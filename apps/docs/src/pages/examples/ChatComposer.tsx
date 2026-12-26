import { createSignal, onCleanup } from 'solid-js';
import { ChatComposer, Stack } from 'iu';

export default function Example() {
  const suggestions = [
    { value: 'mina', label: 'Mina Park' },
    { value: 'max', label: 'Max Lee' },
    { trigger: '/', value: 'help', label: 'Help' },
  ];
  const [text, sent] = createSignal('');
  let stop: (() => void) | undefined;
  onCleanup(() => stop?.());
  return (
    <Stack>
      <ChatComposer
        placeholder="Message or @mention"
        attachments={{ maxFiles: 4 }}
        suggestions={suggestions}
        onStop={() => stop?.()}
        onSend={(message, files) =>
          new Promise<void>((resolve) => {
            const timer = setTimeout(() => {
              sent(message || files.map((f) => f.name).join(', '));
              stop = undefined;
              resolve();
            }, 900);
            stop = () => {
              clearTimeout(timer);
              resolve();
            };
          })
        }
      />
      {text() && <output>{text()}</output>}
    </Stack>
  );
}
