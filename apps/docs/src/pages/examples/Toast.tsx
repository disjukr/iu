import { createSignal } from 'solid-js';
import { Button, Stack, Toast } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return (
    <Stack>
      <Button onClick={() => setOn(true)}>Notify</Button>
      <Toast open={on()} onOpenChange={setOn}>
        Changes saved
      </Toast>
    </Stack>
  );
}
