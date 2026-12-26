import { createSignal } from 'solid-js';
import { Button, Toast } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return (
    <div style={{ contain: 'layout', 'min-block-size': '10em' }}>
      <Button onClick={() => setOn(true)}>Notify</Button>
      <Toast open={on()} onOpenChange={setOn}>
        Changes saved
      </Toast>
    </div>
  );
}
