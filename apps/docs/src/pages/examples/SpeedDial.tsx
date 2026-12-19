import { createSignal } from 'solid-js';
import { SpeedDial, Stack } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  const actions = ['Open', 'Rename', 'Archive'].map((label) => ({ label, onSelect: () => setText(label) }));
  return (
    <Stack>
      <SpeedDial label="Actions" actions={actions} />
      <output>{text() || 'Choose a floating action.'}</output>
    </Stack>
  );
}
