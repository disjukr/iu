import { For, createSignal, onCleanup } from 'solid-js';
import {
  ChatComposer,
  ChatLayout,
  ChatMessage,
  ChatSystemMessage,
  ChatToolCalls,
  Button,
  Stack,
  type ToolCall,
} from 'iu';

type Message = { id: number; author: string; text: string; files?: string[] };
const archive = (id: number): Message => ({
  id,
  author: 'Archive',
  text: 'Earlier note ' + id + ' — keep this line in view while reading.',
});

/** Local, deliberately late stream callbacks exercise cancellation without a server. */
export function Conversation() {
  const [messages, set] = createSignal<Message[]>([]),
    [streaming, stream] = createSignal(false),
    [fail, reject] = createSignal(false);
  const [status, update] = createSignal<ToolCall['status']>('pending');
  const [readStatus, read] = createSignal<ToolCall['status']>('error');
  const [rtl, reverse] = createSignal(false);
  let id = 0,
    prior = 0,
    generation = 0;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  function later(fn: () => void, ms: number) {
    const timer = setTimeout(() => {
      timers.delete(timer);
      fn();
    }, ms);
    timers.add(timer);
  }
  function stop() {
    generation++;
    stream(false);
  }
  onCleanup(() => {
    generation++;
    timers.forEach((t) => clearTimeout(t));
  });
  function reply() {
    const active = ++generation,
      key = ++id;
    stream(true);
    set((list) => [...list, { id: key, author: 'Assistant', text: '' }]);
    const chunks = [
      '**Response ' + key + '**\n\n',
      ...Array.from({ length: 12 }, (_, i) => 'Line ' + (i + 1) + ' of the example.\n\n'),
      '\n```ts\nconst sample = "' + 'line'.repeat(80) + '";\n```',
    ];
    chunks.forEach((text, i) =>
      later(
        () => {
          if (active !== generation) return;
          set((list) => list.map((m) => (m.id === key ? { ...m, text: m.text + text } : m)));
          if (i === chunks.length - 1) stream(false);
        },
        100 * (i + 1),
      ),
    );
  }
  function send(text: string, files: readonly File[]) {
    if (fail()) {
      reject(false);
      throw new Error('Simulated send failure');
    }
    set((list) => [...list, { id: ++id, author: 'You', text, files: files.map((file) => file.name) }]);
    reply();
  }
  return (
    <Stack id="conversation" dir={rtl() ? 'rtl' : 'ltr'}>
      <Stack direction="row" wrap gap="0.5em" class="conversation-controls">
        <Button onClick={() => reject(!fail())} aria-pressed={fail() ? 'true' : 'false'}>
          Fail next send
        </Button>
        <Button aria-pressed={rtl() ? 'true' : 'false'} onClick={() => reverse(!rtl())}>
          RTL
        </Button>
        <Button
          aria-label="Clear transcript"
          onClick={() => {
            stop();
            set([]);
          }}
        >
          Clear
        </Button>
      </Stack>
      <ChatLayout
        streaming={streaming()}
        height="clamp(26em, 100dvh - 14em, 36em)"
        onLoadHistory={async () => {
          await new Promise((resolve) => setTimeout(resolve, 120));
          prior -= 8;
          set((list) => [...Array.from({ length: 8 }, (_, i) => archive(prior + i)), ...list]);
        }}
        composer={
          <ChatComposer
            placeholder="Message or @mention"
            attachments={{ accept: '.txt', maxSize: 1024 }}
            suggestions={[
              { value: 'jongchan', label: '최종찬' },
              { trigger: '/', value: 'help', label: 'Help' },
            ]}
            onSend={send}
            streaming={streaming()}
            onStop={stop}
          />
        }
      >
        <For
          each={messages()}
          keyed={(m) => m.id}
          fallback={<ChatSystemMessage>Start a conversation</ChatSystemMessage>}
        >
          {(m) => (
            <ChatMessage
              author={m().author}
              text={m().text}
              markdown={m().author === 'Assistant'}
              copyable
              attachments={m().files?.map((name) => ({ name }))}
              onRetry={m().author === 'Assistant' ? reply : undefined}
              citations={
                m().author === 'Assistant'
                  ? [{ label: 'Source', href: '#conversation', preview: 'Local mock' }]
                  : []
              }
            />
          )}
        </For>
      </ChatLayout>
      <ChatToolCalls
        label="Document review"
        defaultOpen
        calls={[
          {
            id: 'a',
            name: 'Review draft',
            input: 'Give the editor read access to Draft 4.',
            status: status(),
            onApprove: () => update('success'),
            onReject: () => update('rejected'),
          },
          {
            id: 'b',
            name: 'Read file',
            status: readStatus(),
            output:
              readStatus() === 'error'
                ? 'Draft 4 could not be read. Check the file permissions.'
                : readStatus() === 'running'
                  ? 'Reading Draft 4…'
                  : '24 pages',
            onRetry: () => {
              read('running');
              later(() => read('success'), 800);
            },
          },
          { id: 'c', name: 'Export as PDF', status: 'cancelled' },
        ]}
      />
    </Stack>
  );
}
