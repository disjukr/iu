import { For, createSignal } from 'solid-js';
import attachFile from '@iconify-icons/material-symbols/attach-file';
import { Button } from './Button.js';
import { Icon } from './Icon.js';
import { Progress } from './Feedback.js';
import { state, type ValueProps } from './state.js';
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
export function FileUpload(p: FileUploadProps) {
  const [files, set] = state(p, []),
    [errors, report] = createSignal<string[]>([]),
    [drag, highlight] = createSignal(false);
  function add(input: FileList | null) {
    if (!input || p.disabled) return;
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
        messages.push(file.name + ' — ' + reason);
        p.onReject?.(file, reason);
      } else next.push(file);
    }
    if (next.length) set(next);
    report(messages);
  }
  return (
    <div class={s.stack}>
      <label
        class={s.fileDrop}
        style={{ background: drag() ? s.tint : undefined }}
        onDragOver={(e) => {
          e.preventDefault();
          highlight(!p.disabled);
        }}
        onDragLeave={() => highlight(false)}
        onDrop={(e) => {
          e.preventDefault();
          highlight(false);
          add(e.dataTransfer?.files ?? null);
        }}
      >
        <Icon icon={attachFile} />
        {p.label}
        <input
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
      {errors().length > 0 && (
        <div role="alert" class={s.error}>
          {errors().join(', ')}
        </div>
      )}
      <For each={files()}>
        {(f, i) => (
          <div class={[s.row, motion.enter]}>
            <span style={{ 'overflow-wrap': 'anywhere' }}>{f.name}</span>
            {p.progress?.(f) != null && <Progress label={f.name} value={p.progress(f)} />}
            {p.error?.(f) && (
              <span role="alert" class={s.error}>
                {p.error(f)}
              </span>
            )}
            <Button
              disabled={p.disabled}
              aria-label={(p.onCancel ? 'Cancel ' : 'Remove ') + f.name}
              onClick={() => {
                p.onCancel?.(f);
                set(files().filter((_, j) => j !== i()));
              }}
            >
              {p.onCancel ? 'Cancel' : 'Remove'}
            </Button>
          </div>
        )}
      </For>
    </div>
  );
}
