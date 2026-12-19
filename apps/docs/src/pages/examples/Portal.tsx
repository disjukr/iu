import { createSignal } from 'solid-js';
import { Alert, Button, Portal, Stack } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return (
    <Stack>
      <Button onClick={() => setOn(!on())}>Toggle portal</Button>
      {on() && (
        <Portal>
          <div style={{ position: 'fixed', bottom: '1em', right: '1em' }}>
            <Alert>Rendered outside the article</Alert>
          </div>
        </Portal>
      )}
    </Stack>
  );
}
