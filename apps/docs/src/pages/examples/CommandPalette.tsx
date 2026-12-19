import { createSignal } from 'solid-js';
import { CommandPalette, Stack } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  const actions = ['Open', 'Rename', 'Archive'].map((label) => ({ label, onSelect: () => setText(label) }));
  return (
    <Stack>
      <CommandPalette label="Find command" actions={actions} />
      <output>{text()}</output>
    </Stack>
  );
}
