import { createSignal } from 'solid-js';
import { MenuButton, Stack } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  const actions = ['Open', 'Rename', 'Archive'].map((label) => ({ label, onSelect: () => setText(label) }));
  return (
    <Stack>
      <MenuButton label="Actions" actions={actions} />
      <output>{text()}</output>
    </Stack>
  );
}
