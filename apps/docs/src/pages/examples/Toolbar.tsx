import { createSignal } from 'solid-js';
import { Button, Toolbar } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  return (
    <Toolbar label="History">
      <Button onClick={() => setText('Undo')}>Undo</Button>
      <Button onClick={() => setText('Redo')}>Redo</Button>
      <output>{text()}</output>
    </Toolbar>
  );
}
