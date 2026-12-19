import { createSignal } from 'solid-js';
import { ChatToolCalls } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return (
    <ChatToolCalls
      label="Review"
      defaultOpen
      calls={[
        {
          id: 'draft',
          name: 'Publish draft',
          status: on() ? 'success' : 'pending',
          input: 'Draft 4',
          onApprove: () => setOn(true),
        },
        { id: 'lint', name: 'Check format', status: 'success', output: 'No issues' },
      ]}
    />
  );
}
