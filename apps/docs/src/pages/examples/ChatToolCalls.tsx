import { createSignal } from 'solid-js';
import { ChatToolCalls, type ToolCall } from 'iu';

const checks: ToolCall[] = ['Check page size', 'Embed fonts', 'Flatten artwork', 'Save PDF'].map(
  (name, i) => ({ id: String(i), name, status: 'success' }),
);

export default function Example() {
  const [approval, decide] = createSignal<ToolCall['status']>('pending');
  const [failed, fail] = createSignal(true);
  const [running, run] = createSignal(true);
  return (
    <ChatToolCalls
      label="Cover proof"
      calls={[
        ...checks,
        {
          id: 'share',
          name: 'Share draft',
          status: approval(),
          input: 'Give Rae Lee read access to Cover proof.pdf.',
          onApprove: () => decide('success'),
          onReject: () => decide('rejected'),
        },
        {
          id: 'export',
          name: 'Export preview',
          status: failed() ? 'error' : 'success',
          output: failed() ? 'The preview file is locked. Close it and try again.' : 'Preview saved.',
          onRetry: () => fail(false),
        },
        {
          id: 'archive',
          name: 'Archive originals',
          status: running() ? 'running' : 'cancelled',
          onCancel: () => run(false),
        },
      ]}
    />
  );
}
