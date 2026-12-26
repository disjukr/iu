import { children, For, Show, createSignal, createEffect, onCleanup, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Button } from './Button.js';
import { Avatar, Link } from './Content.js';
import { CopyButton } from './CopyButton.js';
import { safeUrl } from './safeUrl.js';
import { Markdown } from './Markdown.js';
import { Timestamp } from './Time.js';
import { Citation, type CitationProps } from './Overlays.js';
import { Collapsible } from './Disclosure.js';
import { FileUpload, type FileUploadProps } from './FileUpload.js';
import { Mentions, type Suggestion } from './Search.js';
import { state, aria, type Box, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type ChatComposerProps = ValueProps<string> & {
  label?: string;
  placeholder?: string;
  streaming?: boolean;
  onStop?: () => void;
  onSend: (draft: string, files: readonly File[]) => void | Promise<void>;
  suggestions?: readonly Suggestion[];
  attachments?: boolean | Omit<FileUploadProps, 'label' | 'value' | 'onValueChange'>;
  files?: readonly File[];
  onFilesChange?: (files: readonly File[]) => void;
  error?: string;
};
export function ChatComposer(p: ChatComposerProps) {
  const [draft, write] = state(p, ''),
    [files, attach] = state<readonly File[]>(
      {
        get value() {
          return p.files;
        },
        onValueChange: (items) => p.onFilesChange?.(items),
      },
      [],
    );
  const [sending, pending] = createSignal(false),
    [failed, fail] = createSignal(false);
  let busy = false,
    revision = 0,
    input: HTMLTextAreaElement;
  onCleanup(() => {
    revision++;
  });
  function stop() {
    revision++;
    onSettled(() => {
      input.focus();
    });
    busy = false;
    pending(false);
    p.onStop?.();
  }
  async function send() {
    if (p.disabled || p.streaming || busy || (!draft().trim() && !files().length)) return;
    busy = true;
    const token = ++revision,
      text = draft(),
      items = files();
    pending(true);
    fail(false);
    try {
      await p.onSend(text, items);
      if (token !== revision) return;
      if (draft() === text) write('');
      if (files() === items) attach([]);
    } catch {
      if (token === revision) fail(true);
    } finally {
      if (token === revision) {
        busy = false;
        pending(false);
        onSettled(() => {
          if (input.isConnected) input.focus();
        });
      }
    }
  }
  return (
    <div class={[s.stack, s.panel]} aria-busy={aria(sending())}>
      <Mentions
        label={p.label ?? 'Message'}
        placeholder={p.placeholder}
        autoResize
        rows={2}
        ref={(el) => {
          input = el;
        }}
        disabled={p.disabled}
        readonly={sending()}
        style={{ 'max-height': '30dvh', resize: 'none', width: '100%' }}
        suggestions={p.suggestions ?? []}
        value={draft()}
        onValueChange={write}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            void send();
          }
        }}
      />
      {p.attachments && (
        <FileUpload
          multiple
          {...(typeof p.attachments === 'object' ? p.attachments : {})}
          label="Attach files"
          value={files()}
          onValueChange={attach}
          disabled={p.disabled || sending()}
        />
      )}
      {(p.error || failed()) && (
        <span class={s.error} role="alert">
          {p.error ?? 'Message could not be sent. Try again.'}
        </span>
      )}
      <div class={s.row}>
        {p.streaming || (sending() && p.onStop) ? (
          <Button disabled={p.disabled || !p.onStop} onClick={stop}>
            Stop
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={p.disabled || sending() || (!draft().trim() && !files().length)}
            onClick={() => void send()}
          >
            {sending() ? 'Sending…' : 'Send'}
          </Button>
        )}
      </div>
    </div>
  );
}
export type ChatLayoutProps = Box & {
  label?: string;
  composer: JSX.Element;
  height?: string;
  loading?: boolean;
  streaming?: boolean;
  onLoadHistory?: () => void | Promise<void>;
  empty?: JSX.Element;
  error?: string;
};
export function ChatLayout(p: ChatLayoutProps) {
  const messages = children(() => p.children);
  let viewport: HTMLDivElement,
    content: HTMLDivElement,
    following = true,
    loading = false,
    alive = true;
  const [unread, notify] = createSignal(false),
    [pending, wait] = createSignal(false),
    [failed, fail] = createSignal(false);
  function bottom() {
    following = true;
    viewport.scrollTop = viewport.scrollHeight;
    notify(false);
  }
  function scroll() {
    if (!loading) {
      following = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 24;
      if (following) notify(false);
    }
  }
  async function history() {
    if (loading || !p.onLoadHistory) return;
    loading = true;
    wait(true);
    fail(false);
    const before = viewport.scrollHeight,
      y = viewport.scrollTop;
    try {
      await p.onLoadHistory();
      await new Promise(requestAnimationFrame);
      if (alive) viewport.scrollTop = y + viewport.scrollHeight - before;
    } catch {
      if (alive) fail(true);
    } finally {
      loading = false;
      if (alive) {
        wait(false);
        scroll();
      }
    }
  }
  onSettled(() => {
    bottom();
    const resize = new ResizeObserver(() => {
      if (!loading && following) bottom();
    });
    resize.observe(content);
    resize.observe(viewport);
    const observer = new MutationObserver(() => {
      if (!loading) {
        if (following) bottom();
        else notify(true);
      }
    });
    observer.observe(content, { childList: true, characterData: true, subtree: true });
    return () => {
      alive = false;
      resize.disconnect();
      observer.disconnect();
    };
  });
  return (
    <section
      class={[s.stack, p.class]}
      id={p.id}
      dir={p.dir}
      style={{ height: p.height ?? '32em', 'min-height': 0 }}
    >
      {p.onLoadHistory && (
        <Button disabled={pending() || p.loading} onClick={() => void history()}>
          {pending() ? 'Loading…' : 'Load earlier messages'}
        </Button>
      )}
      {(failed() || p.error) && (
        <div role="alert" class={s.error}>
          {p.error ?? 'History could not be loaded.'}
        </div>
      )}
      <div
        role="log"
        aria-label={p.label ?? 'Conversation'}
        aria-live={p.streaming ? 'off' : 'polite'}
        aria-busy={aria(p.loading || p.streaming)}
        tabindex={0}
        ref={(el) => {
          viewport = el;
        }}
        onScroll={scroll}
        class={s.scroller}
        style={{ flex: '1 1 auto', 'min-height': 0, 'overflow-anchor': 'none' }}
      >
        <div
          class={s.stack}
          ref={(el) => {
            content = el;
          }}
        >
          {messages.toArray().length ? messages() : p.empty}
        </div>
      </div>
      <span class={s.hidden} role="status">
        {p.loading ? 'Loading conversation' : p.streaming ? 'Receiving response' : ''}
      </span>
      {unread() && (
        <div class={[s.stack, motion.enter]}>
          <Button
            onClick={() => {
              bottom();
              viewport.focus();
            }}
          >
            New messages
          </Button>
        </div>
      )}
      <div class={s.scroller} style={{ 'max-height': '65%', 'flex-shrink': 0 }}>
        {p.composer}
      </div>
    </section>
  );
}
export type ChatMessageMetadataProps = { timestamp?: Date | string | number; status?: string };
export function ChatMessageMetadata(p: ChatMessageMetadataProps) {
  return (
    <span class={s.muted} style={{ display: 'inline-flex', 'flex-wrap': 'wrap', gap: '.25em .75em' }}>
      {p.timestamp != null && <Timestamp value={p.timestamp} />}
      <span role="status" class={!p.status && s.hidden}>
        {p.status}
      </span>
    </span>
  );
}
export type ChatMessageProps = Box &
  ChatMessageMetadataProps & {
    author: string;
    avatar?: string;
    text?: string;
    markdown?: boolean;
    citations?: readonly CitationProps[];
    attachments?: readonly { name: string; href?: string; error?: string }[];
    copyable?: boolean;
    onRetry?: () => void;
    onFeedback?: (positive: boolean) => void;
  };
export function ChatMessage(p: ChatMessageProps) {
  return (
    <article id={p.id} dir={p.dir} class={[s.stack, s.message, p.class]} aria-label={p.author}>
      <header class={s.row} style={{ 'flex-wrap': 'nowrap' }}>
        <Avatar name={p.author} src={p.avatar} />
        <strong style={{ flex: 1 }}>{p.author}</strong>
        {p.copyable && <CopyButton text={p.text ?? ''} />}
      </header>
      {p.text &&
        (p.markdown ? (
          <Markdown source={p.text} />
        ) : (
          <div style={{ 'white-space': 'pre-wrap' }}>{p.text}</div>
        ))}
      {p.children}
      <For each={p.attachments}>
        {(file) => (
          <div>
            {file.href && safeUrl(file.href) && !file.error ? (
              <Link href={file.href}>{file.name}</Link>
            ) : (
              file.name
            )}{' '}
            {file.error && (
              <span class={s.error} role="alert">
                {file.error}
              </span>
            )}
          </div>
        )}
      </For>
      {!!p.citations?.length && (
        <div class={s.row}>
          <For each={p.citations}>
            {(c) => (safeUrl(c.href) ? <Citation {...c} /> : <span>{c.label}</span>)}
          </For>
        </div>
      )}
      {(p.timestamp != null || p.status != null) && (
        <ChatMessageMetadata timestamp={p.timestamp} status={p.status} />
      )}
      {(p.onRetry || p.onFeedback) && (
        <div class={s.row}>
          {p.onRetry && <Button onClick={() => p.onRetry?.()}>Retry</Button>}
          {p.onFeedback && (
            <>
              <Button onClick={() => p.onFeedback?.(true)}>Helpful</Button>
              <Button onClick={() => p.onFeedback?.(false)}>Not helpful</Button>
            </>
          )}
        </div>
      )}
    </article>
  );
}
export type ChatSystemMessageProps = Box & { separator?: boolean; urgent?: boolean };
export function ChatSystemMessage(p: ChatSystemMessageProps) {
  return (
    <div
      class={[s.muted, !p.separator && motion.fade, p.class]}
      dir={p.dir}
      id={p.id}
      role={p.separator ? 'separator' : p.urgent ? 'alert' : 'status'}
      style={{
        'text-align': 'center',
        'overflow-wrap': 'anywhere',
        'border-block-start': p.separator ? s.line : undefined,
      }}
    >
      {p.children}
    </div>
  );
}
export type ToolCall = {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'success' | 'error' | 'cancelled' | 'rejected';
  input?: JSX.Element;
  output?: JSX.Element;
  onApprove?: () => void;
  onReject?: () => void;
  onRetry?: () => void;
  onCancel?: () => void;
};
export type ChatToolCallsProps = { calls: readonly ToolCall[]; label?: string; defaultOpen?: boolean };
const callStatus = {
  pending: 'Pending',
  running: 'Running',
  success: 'Completed',
  error: 'Failed',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
};
export function ChatToolCalls(p: ChatToolCallsProps) {
  const list = () => (
    <div class={[s.stack, s.panel]}>
      <For each={p.calls} keyed={(call) => call.id}>
        {(call) => (
          <div class={[s.toolCall, motion.fade]}>
            {call().input != null || call().output != null ? (
              <Collapsible label={call().name}>
                <div class={s.scroller} style={{ 'max-height': '16em', 'white-space': 'pre-wrap' }}>
                  {call().input}
                  <div>{call().output}</div>
                </div>
              </Collapsible>
            ) : (
              <strong class={s.disclosurePanel}>{call().name}</strong>
            )}
            <div class={[s.row, s.disclosurePanel]}>
              <span role="status" class={[s.muted, call().status === 'error' && s.error]}>
                <Show when={call().status} keyed>
                  {(status) => <span class={motion.fade}>{callStatus[status]}</span>}
                </Show>
              </span>
              {call().status === 'pending' && call().onApprove && (
                <Button onClick={() => call().onApprove?.()}>Approve</Button>
              )}
              {call().status === 'pending' && call().onReject && (
                <Button onClick={() => call().onReject?.()}>Reject</Button>
              )}
              {call().status === 'error' && call().onRetry && (
                <Button onClick={() => call().onRetry?.()}>Retry</Button>
              )}
              {['pending', 'running'].includes(call().status) && call().onCancel && (
                <Button onClick={() => call().onCancel?.()}>Cancel</Button>
              )}
            </div>
          </div>
        )}
      </For>
    </div>
  );
  return (
    <>
      {p.label ? (
        <Collapsible label={p.label} defaultOpen={p.defaultOpen}>
          {list()}
        </Collapsible>
      ) : (
        list()
      )}
    </>
  );
}
