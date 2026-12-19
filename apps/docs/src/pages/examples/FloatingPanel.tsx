import { createSignal } from 'solid-js';
import { Button, FloatingPanel, Stack } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return (
    <Stack>
      <Button onClick={() => setOn(true)}>Open window</Button>
      {on() && (
        <FloatingPanel title="Inspector" onClose={() => setOn(false)}>
          Document details
        </FloatingPanel>
      )}
    </Stack>
  );
}
