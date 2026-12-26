import { createMemo, createSignal, createUniqueId, For, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import check from '@iconify-icons/material-symbols/check';
import clock from '@iconify-icons/material-symbols/schedule';
import problem from '@iconify-icons/material-symbols/error-outline';
import cancelled from '@iconify-icons/material-symbols/block';
import expand from '@iconify-icons/material-symbols/expand-more';
import { Icon } from './Icon.js';
import { Button } from './Button.js';
import { aria } from './state.js';
import * as c from './chat.css.js';
import * as motion from './motion.css.js';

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
const icons = {
  pending: clock,
  running: clock,
  success: check,
  error: problem,
  cancelled,
  rejected: cancelled,
};
const resolved = (call: ToolCall) =>
  call.status === 'success' || call.status === 'cancelled' || call.status === 'rejected';

function Run(p: { call: ToolCall; returnFocus: () => void }) {
  const id = 'iu-call-' + createUniqueId();
  const status = () => p.call.status;
  const [open, toggle] = createSignal(() => status() === 'pending' || status() === 'error');

  const details = () => p.call.input != null || p.call.output != null;
  const label = () => (status() === 'pending' && p.call.onApprove ? 'Approval needed' : callStatus[status()]);
  let row: HTMLDivElement;
  function act(event: MouseEvent) {
    const trigger = event.target instanceof Element ? event.target.closest('button') : undefined;
    const restore = trigger && trigger.contains(trigger.ownerDocument.activeElement);
    if (!trigger || !restore) return;
    onSettled(() => {
      if (trigger.isConnected || trigger.ownerDocument.activeElement !== trigger.ownerDocument.body) return;
      const target = row.isConnected && row.querySelector<HTMLButtonElement>('button');
      if (target) target.focus();
      else p.returnFocus();
    });
  }
  const heading = () => (
    <>
      {status() === 'running' ? (
        <span class={c.running} aria-hidden="true" />
      ) : (
        <Icon icon={icons[status()]} size="1.1875em" />
      )}
      <span id={id + '-name'} class={c.name}>
        {p.call.name}
      </span>
      <span class={c.state} role="status" id={id + '-status'}>
        {label()}
      </span>
    </>
  );
  return (
    <div
      ref={(el) => {
        row = el;
      }}
      class={c.call}
      data-state={status()}
    >
      {details() ? (
        <button
          type="button"
          class={c.heading}
          aria-controls={id}
          aria-label={p.call.name}
          aria-describedby={id + '-status'}
          aria-expanded={aria(open())}
          onClick={() => toggle(!open())}
        >
          {heading()}
          <Icon icon={expand} size="1.125em" />
        </button>
      ) : (
        <div class={c.heading}>{heading()}</div>
      )}
      {details() && (
        <div class={motion.fold} hidden={!open()} inert={!open()} id={id}>
          <div class={motion.foldBody}>
            <div class={c.payload}>
              {p.call.input != null && <div>{p.call.input}</div>}
              {p.call.output != null && <div>{p.call.output}</div>}
            </div>
          </div>
        </div>
      )}
      <div class={c.decisions} onClick={act}>
        {status() === 'pending' && p.call.onApprove && (
          <Button variant="primary" aria-describedby={id + '-name'} onClick={() => p.call.onApprove?.()}>
            Approve
          </Button>
        )}
        {status() === 'pending' && p.call.onReject && (
          <Button variant="ghost" aria-describedby={id + '-name'} onClick={() => p.call.onReject?.()}>
            Reject
          </Button>
        )}
        {status() === 'error' && p.call.onRetry && (
          <Button aria-describedby={id + '-name'} onClick={() => p.call.onRetry?.()}>
            Retry
          </Button>
        )}
        {(status() === 'pending' || status() === 'running') && p.call.onCancel && (
          <Button variant="ghost" aria-describedby={id + '-name'} onClick={() => p.call.onCancel?.()}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
export function ChatToolCalls(p: ChatToolCallsProps) {
  const id = 'iu-call-history-' + createUniqueId();
  const [expanded, expandHistory] = createSignal(p.defaultOpen ?? false);
  const active = createMemo(() => p.calls.filter((call) => !resolved(call)));
  const history = createMemo(() => p.calls.filter(resolved));
  const summary = () => {
    const closed = history();
    const count = closed.length;
    return closed.every((c) => c.status === 'success')
      ? count + (count === 1 ? ' task completed' : ' tasks completed')
      : count + (count === 1 ? ' past task' : ' past tasks');
  };
  let group: HTMLDivElement;
  function focus() {
    if (!group.isConnected) return;
    const next = group.querySelector<HTMLButtonElement>('button:not([inert] *)');
    (next ?? group).focus();
  }
  return (
    <div
      class={c.jobs}
      role="group"
      aria-label={p.label ?? 'Tool calls'}
      ref={(el) => {
        group = el;
      }}
      tabindex={-1}
    >
      {p.label && <span class={c.jobsTitle}>{p.label}</span>}
      <For each={active()} keyed={(call) => call.id}>
        {(call) => <Run call={call()} returnFocus={focus} />}
      </For>
      {history().length > 0 && (
        <>
          <button
            type="button"
            class={[c.heading, c.historyToggle]}
            aria-expanded={aria(expanded())}
            aria-controls={id}
            onClick={() => expandHistory(!expanded())}
          >
            <Icon icon={check} size="1.1875em" />
            <span class={c.name}>{summary()}</span>
            <Icon icon={expand} size="1.125em" />
          </button>
          <div class={motion.fold} hidden={!expanded()} inert={!expanded()} id={id}>
            <div class={motion.foldBody}>
              <For each={history()} keyed={(call) => call.id}>
                {(call) => <Run call={call()} returnFocus={focus} />}
              </For>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
