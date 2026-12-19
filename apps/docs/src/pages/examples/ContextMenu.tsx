import { createSignal } from 'solid-js';
import { ContextMenu, Stack } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  const actions = ['Open', 'Rename', 'Archive'].map((label) => ({ label, onSelect: () => setText(label) }));
  return (
    <Stack>
      <ContextMenu label="File" actions={actions}>
        Report.txt
      </ContextMenu>
      <output>{text()}</output>
    </Stack>
  );
}
