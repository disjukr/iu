import { children, For, Show, createSignal, onCleanup, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import like from '@iconify-icons/material-symbols/thumb-up-outline';
import liked from '@iconify-icons/material-symbols/thumb-up';
import dislike from '@iconify-icons/material-symbols/thumb-down-outline';
import disliked from '@iconify-icons/material-symbols/thumb-down';
import retry from '@iconify-icons/material-symbols/refresh';
import fileIcon from '@iconify-icons/material-symbols/description-outline';
import problem from '@iconify-icons/material-symbols/error-outline';
import sendIcon from '@iconify-icons/material-symbols/arrow-upward';
import stopIcon from '@iconify-icons/material-symbols/stop-rounded';
import down from '@iconify-icons/material-symbols/arrow-downward';
import { Icon } from './Icon.js';
import * as chat from './chat.css.js';
import { Button } from './Button.js';
import { Avatar, Link } from './Content.js';
import { CopyButton } from './CopyButton.js';
import { safeUrl } from './safeUrl.js';
import { Markdown } from './Markdown.js';
import { Timestamp } from './Time.js';
import { Citation, type CitationProps } from './Overlays.js';
import { Collapsible } from './Disclosure.js';
import { FileArea, type FileUploadProps } from './FileUpload.js';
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
      if (input?.isConnected) input.focus({ preventScroll: true });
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
          if (input?.isConnected && input.ownerDocument.activeElement === input.ownerDocument.body)
            input.focus({ preventScroll: true });
        });
      }
    }
  }
  const stopping = () => !!(p.streaming || (sending() && p.onStop));
  const canSend = () => !p.disabled && !sending() && Boolean(draft().trim() || files().length);
  const row = (picker?: JSX.Element) => (
    <div class={chat.composeRow}>
      {picker}
      <div class={chat.entry}>
        <Mentions
          aria-label={p.label ?? 'Message'}
          placeholder={p.placeholder ?? p.label ?? 'Message'}
          rows={1}
          autoResize
          ref={(el) => {
            input = el;
          }}
          disabled={p.disabled}
          readonly={sending()}
          suggestions={p.suggestions ?? []}
          value={draft()}
          onValueChange={(text) => {
            write(text);
            fail(false);
          }}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              !e.isComposing &&
              !e.defaultPrevented &&
              e.keyCode !== 229
            ) {
              e.preventDefault();
              if (!e.repeat) void send();
            }
          }}
        />
      </div>
      <Button
        variant="primary"
        padding="custom"
        class={chat.send}
        aria-label={stopping() ? 'Stop' : 'Send'}
        title={stopping() ? 'Stop' : 'Send'}
        disabled={stopping() ? p.disabled || !p.onStop : !canSend()}
        loading={sending() && !stopping()}
        onClick={() => {
          if (stopping()) stop();
          else {
            input.focus({ preventScroll: true });
            void send();
          }
        }}
      >
        <Show
          when={stopping()}
          fallback={
            <span class={chat.actionIcon}>
              <Icon icon={sendIcon} size="1.375em" />
            </span>
          }
        >
          <span class={chat.actionIcon}>
            <Icon icon={stopIcon} size="1.5em" />
          </span>
        </Show>
      </Button>
    </div>
  );
  return (
    <div class={chat.composer} aria-busy={aria(sending())}>
      {p.attachments ? (
        <FileArea
          multiple
          {...(typeof p.attachments === 'object' ? p.attachments : {})}
          label="Attach files"
          value={files()}
          onValueChange={(items) => {
            attach(items);
            fail(false);
          }}
          disabled={p.disabled || sending() || (typeof p.attachments === 'object' && p.attachments.disabled)}
          compose={row}
        />
      ) : (
        row()
      )}
      {(p.error || failed()) && (
        <div class={[s.error, chat.sendError, motion.enter]} role="alert">
          {p.error ?? 'Message could not be sent. Try again.'}
        </div>
      )}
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
  const [away, setAway] = createSignal(false);
  const [unread, notify] = createSignal(false),
    [pending, wait] = createSignal(false),
    [failed, fail] = createSignal(false);
  function bottom() {
    following = true;
    setAway(false);
    viewport.scrollTop = viewport.scrollHeight;
    notify(false);
  }
  function scroll() {
    if (!loading) {
      following = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 24;
      setAway(!following);
      if (following) notify(false);
    }
  }
  async function history() {
    if (loading || p.loading || !p.onLoadHistory) return;
    loading = true;
    wait(true);
    fail(false);
    // Compare the same element before and after prepending. A concurrent
    // stream may also have added height at the other end of the log.
    const anchor = content.firstElementChild;
    const top = () => (anchor ? anchor.getBoundingClientRect().top - content.getBoundingClientRect().top : 0);
    const previous = top(),
      height = viewport.scrollHeight;
    try {
      await p.onLoadHistory();
      await new Promise(requestAnimationFrame);
      if (alive)
        viewport.scrollTop += anchor?.isConnected ? top() - previous : viewport.scrollHeight - height;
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
    const observer = new MutationObserver((records) => {
      if (loading) return;
      if (following) {
        bottom();
        return;
      }
      const last = content.lastElementChild;
      if (
        records.some((event) => {
          if (event.target === content) return Array.from(event.addedNodes).some((node) => node === last);
          const element = event.target instanceof Element ? event.target : event.target.parentElement;
          return !!element && !!last?.contains(element) && !element.closest('button,[role=status],[popover]');
        })
      )
        notify(true);
    });
    observer.observe(content, { childList: true, characterData: true, subtree: true });
    return () => {
      alive = false;
      resize.disconnect();
      observer.disconnect();
    };
  });
  return (
    <section class={[chat.layout, p.class]} id={p.id} dir={p.dir} style={{ height: p.height ?? '32em' }}>
      {p.onLoadHistory && (
        <Button
          class={chat.history}
          variant="ghost"
          padding="fit"
          aria-disabled={aria(pending() || p.loading)}
          onClick={() => void history()}
        >
          {pending() ? 'Loading…' : 'Load earlier messages'}
        </Button>
      )}
      {(failed() || p.error) && (
        <div role="alert" class={s.error}>
          {p.error ?? 'History could not be loaded.'}
        </div>
      )}
      <div class={chat.timeline}>
        <div
          role="log"
          aria-label={p.label ?? 'Conversation'}
          aria-live={p.streaming || pending() || p.loading ? 'off' : 'polite'}
          aria-busy={aria(p.loading || p.streaming || pending())}
          tabindex={0}
          ref={(el) => {
            viewport = el;
          }}
          onScroll={scroll}
          class={chat.log}
        >
          <div
            class={chat.records}
            ref={(el) => {
              content = el;
            }}
          >
            {messages.toArray().length ? messages() : p.empty}
          </div>
        </div>
        {away() && (
          <div class={[chat.jump, motion.enter]}>
            <Button
              padding="custom"
              class={chat.latest}
              aria-label={unread() ? 'New messages' : 'Jump to latest'}
              onClick={() => {
                bottom();
                viewport.focus({ preventScroll: true });
              }}
            >
              <Icon icon={down} size="1.25em" />
              {unread() && 'New messages'}
            </Button>
          </div>
        )}
      </div>
      <span class={s.hidden} role="status">
        {p.loading || pending() ? 'Loading conversation' : p.streaming ? 'Receiving response' : ''}
      </span>
      <div class={chat.tray}>{p.composer}</div>
    </section>
  );
}
export type ChatMessageMetadataProps = {
  timestamp?: Date | string | number;
  locale?: string;
  timeZone?: string;
  status?: string;
  statusTone?: 'normal' | 'error';
};
export function ChatMessageMetadata(p: ChatMessageMetadataProps) {
  return (
    <span class={chat.meta}>
      {p.timestamp != null && (
        <Timestamp value={p.timestamp} locale={p.locale} timeZone={p.timeZone} format="time" dir="auto" />
      )}
      <span
        role="status"
        class={!p.status && s.hidden}
        data-error={p.statusTone === 'error' ? '' : undefined}
      >
        <Show when={p.status} keyed>
          {(status) => (
            <span class={motion.fade}>
              {p.statusTone === 'error' && (
                <>
                  <Icon icon={problem} size="1.125em" />{' '}
                </>
              )}
              {status}
            </span>
          )}
        </Show>
      </span>
    </span>
  );
}
export type ChatMessageProps = Box &
  ChatMessageMetadataProps & {
    author: string;
    avatar?: string;
    /** Suppress the repeated byline for consecutive messages from one author. */
    continued?: boolean;
    text?: string;
    markdown?: boolean;
    citations?: readonly CitationProps[];
    attachments?: readonly { name: string; href?: string; error?: string }[];
    copyable?: boolean;
    onRetry?: () => void;
    onFeedback?: (positive: boolean) => void;
  };
export function ChatMessage(p: ChatMessageProps) {
  const [feedback, respond] = createSignal<boolean>();
  function rate(positive: boolean) {
    if (feedback() === positive) return;
    respond(positive);
    p.onFeedback?.(positive);
  }
  return (
    <article
      id={p.id}
      dir={p.dir}
      class={[chat.message, p.class]}
      aria-label={p.author}
      data-continued={p.continued ? '' : undefined}
    >
      {!p.continued && (
        <span class={chat.author}>
          <Avatar decorative name={p.author} src={p.avatar} />
        </span>
      )}
      <div class={chat.messageBody}>
        {(!p.continued || p.timestamp != null || p.status) && (
          <header class={chat.byline}>
            {!p.continued && <strong>{p.author}</strong>}
            {(p.timestamp != null || p.status != null) && (
              <ChatMessageMetadata
                timestamp={p.timestamp}
                locale={p.locale}
                timeZone={p.timeZone}
                status={p.status}
                statusTone={p.statusTone}
              />
            )}
          </header>
        )}
        {p.text && (p.markdown ? <Markdown source={p.text} /> : <div class={chat.content}>{p.text}</div>)}
        {p.children}
        <For each={p.attachments}>
          {(file) => (
            <div class={chat.file}>
              <Icon icon={fileIcon} size="1.25em" />
              <span>
                <bdi>
                  {file.href && safeUrl(file.href) && !file.error ? (
                    <Link href={file.href}>{file.name}</Link>
                  ) : (
                    file.name
                  )}
                </bdi>
                {file.error && (
                  <span class={s.error} role="alert">
                    {' '}
                    {file.error}
                  </span>
                )}
              </span>
            </div>
          )}
        </For>
        {!!p.citations?.length && (
          <div class={chat.sources}>
            <For each={p.citations}>{(c) => <Citation {...c} />}</For>
          </div>
        )}
        {(p.copyable || p.onRetry || p.onFeedback) && (
          <div class={chat.actions}>
            {p.copyable && (
              <CopyButton
                text={p.text ?? ''}
                disabled={!p.text}
                aria-label="Copy"
                padding="custom"
                variant="ghost"
              />
            )}
            {p.onRetry && (
              <Button variant="ghost" padding="custom" aria-label="Retry" onClick={() => p.onRetry?.()}>
                <Icon icon={retry} size="1.1875em" />
                {p.statusTone === 'error' && 'Retry'}
              </Button>
            )}
            {p.onFeedback && (
              <>
                <Button
                  variant="ghost"
                  padding="custom"
                  aria-label="Helpful"
                  title="Helpful"
                  aria-pressed={aria(feedback() === true)}
                  onClick={() => rate(true)}
                >
                  <Icon icon={feedback() === true ? liked : like} size="1.0625em" />
                </Button>
                <Button
                  variant="ghost"
                  padding="custom"
                  aria-label="Not helpful"
                  title="Not helpful"
                  aria-pressed={aria(feedback() === false)}
                  onClick={() => rate(false)}
                >
                  <Icon icon={feedback() === false ? disliked : dislike} size="1.0625em" />
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
export type ChatSystemMessageProps = Box & { separator?: boolean; urgent?: boolean; live?: boolean };
export function ChatSystemMessage(p: ChatSystemMessageProps) {
  return (
    <div
      class={[chat.event, !p.separator && motion.fade, p.class]}
      dir={p.dir}
      id={p.id}
      role={p.separator ? 'separator' : p.urgent ? 'alert' : p.live ? 'status' : undefined}
      aria-label={p.separator && typeof p.children === 'string' ? p.children : undefined}
      aria-live={!p.urgent && !p.live ? 'off' : undefined}
    >
      <span>{p.children}</span>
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
