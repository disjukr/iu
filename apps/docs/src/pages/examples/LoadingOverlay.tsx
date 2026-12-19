import { createSignal } from 'solid-js';
import { Button, LoadingOverlay, Stack, ToggleButton } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return (
    <Stack>
      <ToggleButton pressed={on()} onPressedChange={setOn}>
        Loading
      </ToggleButton>
      <LoadingOverlay loading={on()}>
        <Button>Save changes</Button>
      </LoadingOverlay>
    </Stack>
  );
}
