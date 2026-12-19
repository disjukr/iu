import { createSignal } from 'solid-js';
import { Button, FocusTrap, Stack, TextField } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return (
    <Stack>
      <Button onClick={() => setOn(true)}>Start editing</Button>
      {on() && (
        <FocusTrap>
          <TextField label="Title" />
          <Button onClick={() => setOn(false)}>Finish</Button>
        </FocusTrap>
      )}
    </Stack>
  );
}
