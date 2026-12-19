import { createSignal } from 'solid-js';
import { AlertDialog, Stack } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  return (
    <Stack>
      <AlertDialog
        trigger="Archive"
        title="Archive project?"
        onConfirm={() => setText('Archived')}
        onCancel={() => setText('Cancelled')}
      >
        You can restore this later.
      </AlertDialog>
      <output>{text()}</output>
    </Stack>
  );
}
