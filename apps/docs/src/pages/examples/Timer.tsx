import { createSignal } from 'solid-js';
import { Button, Stack, Timer } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return (
    <Stack>
      <Timer running={!on()} label="Elapsed time" />
      <Button onClick={() => setOn(!on())}>{on() ? 'Resume' : 'Pause'}</Button>
    </Stack>
  );
}
