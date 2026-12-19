import { createSignal } from 'solid-js';
import { Button, Form, TextField } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  return (
    <Form onValidSubmit={(data) => setText(String(data.get('name')))}>
      <TextField label="Name" name="name" required />
      <Button type="submit">Save</Button>
      <output>{text()}</output>
    </Form>
  );
}
