import { For, createSignal } from 'solid-js';
import type { JSX } from '@solidjs/web';
import attachment from '@iconify-icons/material-symbols/attach-file';
import upload from '@iconify-icons/material-symbols/upload';
import close from '@iconify-icons/material-symbols/close';
import documentIcon from '@iconify-icons/material-symbols/description-outline';
import * as a from './attachment.css.js';
import { Button } from './Button.js';
import { Icon } from './Icon.js';
import { Progress } from './Feedback.js';
import { focusAfter, state, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type FileUploadProps = ValueProps<readonly File[]> & {
  label: string;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  progress?: (file: File) => number | undefined;
  error?: (file: File) => string | undefined;
  onReject?: (file: File, reason: string) => void;
  onCancel?: (file: File) => void;
  onRetry?: (file: File) => void;
};
function accepts(file: File, accept?: string) {
  if (!accept) return true;
  return accept
    .toLowerCase()
    .split(',')
    .some((entry) => {
      const rule = entry.trim();
      return rule.startsWith('.')
        ? file.name.toLowerCase().endsWith(rule)
        : rule.endsWith('/*')
          ? file.type.startsWith(rule.slice(0, -1))
          : file.type === rule;
    });
}
function bytes(size: number) {
  if (size < 1024) return size + ' B';
  return size < 1024 ** 2
    ? Number((size / 1024).toFixed(1)) + ' KB'
    : Number((size / 1024 ** 2).toFixed(1)) + ' MB';
}
export function FileUpload(p: FileUploadProps) {
  return <FileArea {...p} />;
}
// The compact picker shares validation, drop handling and the file queue
// with the full drop zone. Keep a single file input per composer.
export function FileArea(p: FileUploadProps & { compose?: (picker: JSX.Element) => JSX.Element }) {
  let picker: HTMLInputElement;
  const limits = () =>
    [
      p.accept,
      p.maxSize != null ? 'Up to ' + bytes(p.maxSize) : '',
      p.multiple && p.maxFiles ? p.maxFiles + ' files' : '',
    ]
      .filter(Boolean)
      .join(' · ');
  const [files, set] = state(p, []),
    [errors, report] = createSignal<string[]>([]),
    [drag, highlight] = createSignal(false);
  function add(input: FileList | null) {
    if (!input?.length || p.disabled) return;
    const next = p.multiple ? [...files()] : [],
      messages: string[] = [];
    for (const file of Array.from(input)) {
      const reason = !accepts(file, p.accept)
        ? 'Unsupported file type'
        : file.size > (p.maxSize ?? Infinity)
          ? 'File too large'
          : next.length >= (p.multiple ? (p.maxFiles ?? Infinity) : 1)
            ? 'Too many files'
            : '';
      if (reason) {
        const hint = reason === 'File too large' ? 'Maximum ' + bytes(p.maxSize!) : reason;
        messages.push(file.name + ' · ' + hint);
        p.onReject?.(file, reason);
      } else next.push(file);
    }
    if (next.length && (!p.multiple || next.length > files().length)) set(next);
    report(messages);
  }
  const pickerControl = () => (
    <label
      class={p.compose ? a.attach : a.drop}
      title={p.compose ? [p.label, limits()].filter(Boolean).join(' · ') : undefined}
      data-over={drag() ? 'true' : undefined}
    >
      <Icon icon={p.compose ? attachment : upload} size={p.compose ? '1.375em' : '1.625em'} />
      {!p.compose && (
        <>
          <span style={{ 'font-weight': 550 }}>{p.label}</span>
          {limits() && <span class={s.muted}>{limits()}</span>}
        </>
      )}
      <input
        ref={(el) => {
          picker = el;
        }}
        aria-label={p.label}
        class={s.hidden}
        type="file"
        disabled={p.disabled}
        accept={p.accept}
        multiple={p.multiple}
        onChange={(e) => {
          add(e.currentTarget.files);
          e.currentTarget.value = '';
        }}
      />
    </label>
  );
  const queue = () => (
    <>
      {errors().length > 0 && (
        <div role="alert" class={s.error}>
          <For each={errors()}>{(message) => <div>{message}</div>}</For>
        </div>
      )}
      <For each={files()}>
        {(f, i) => (
          <div class={[a.file, motion.enter]}>
            <Icon icon={documentIcon} size="1.375em" />
            <div class={a.info}>
              <bdi class={a.fileName}>{f.name}</bdi>
              <span class={a.fileSize}>{bytes(f.size)}</span>
              {p.error?.(f) ? (
                <span role="alert" class={s.error}>
                  {p.error(f)}
                </span>
              ) : (
                p.progress?.(f) != null && <Progress label={f.name} value={p.progress(f)} />
              )}
            </div>
            {p.error?.(f) && p.onRetry && (
              <Button
                variant="ghost"
                padding="fit"
                aria-label={'Retry ' + f.name}
                disabled={p.disabled}
                onClick={() => p.onRetry?.(f)}
              >
                Retry
              </Button>
            )}
            <Button
              variant="ghost"
              padding="custom"
              class={a.discard}
              disabled={p.disabled}
              aria-label={(p.onCancel ? 'Cancel ' : 'Remove ') + f.name}
              title={p.onCancel ? 'Cancel' : 'Remove'}
              onClick={() => {
                const index = i();
                p.onCancel?.(f);
                set(files().filter((_, j) => j !== index));
                focusAfter(() => picker);
              }}
            >
              <Icon icon={close} size="1.125em" />
            </Button>
          </div>
        )}
      </For>
    </>
  );
  return (
    <div
      class={p.compose ? a.compact : s.stack}
      data-over={drag() ? 'true' : undefined}
      onDragOver={(e) => {
        if (!e.dataTransfer?.types.includes('Files')) return;
        e.preventDefault();
        highlight(!p.disabled);
      }}
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))
          highlight(false);
      }}
      onDrop={(e) => {
        if (!e.dataTransfer?.files?.length) return;
        e.preventDefault();
        highlight(false);
        add(e.dataTransfer.files);
      }}
    >
      {p.compose ? (
        <>
          {(errors().length > 0 || files().length > 0) && <div class={[a.queue, s.stack]}>{queue()}</div>}
          {p.compose(pickerControl())}
        </>
      ) : (
        <>
          {pickerControl()}
          {queue()}
        </>
      )}
    </div>
  );
}
