import { createSignal } from 'solid-js';
import { Menubar, Stack } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  const actions = ['Open', 'Rename', 'Archive'].map((label) => ({ label, onSelect: () => setText(label) }));
  return (
    <Stack>
      <Menubar
        label="Workspace"
        menus={[
          { label: 'File', actions },
          { label: 'Edit', actions },
        ]}
      />
      <output>{text()}</output>
    </Stack>
  );
}
