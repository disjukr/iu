import { createSignal } from 'solid-js';
import { Button, Form, Stack, TextField } from 'iu';
export default function Example() {
  const [recipient, sent] = createSignal('');
  return (
    <Form onValidSubmit={(data) => sent(String(data.get('email')))} onInput={() => sent('')}>
      <TextField label="Name" name="name" autocomplete="name" required />
      <TextField
        label="Email"
        type="email"
        name="email"
        autocomplete="email"
        placeholder="name@example.com"
        required
      />
      <Stack direction="row" align="center" wrap>
        <Button type="submit" variant="primary">
          Save contact
        </Button>
        <output>{recipient() && 'Saved ' + recipient()}</output>
      </Stack>
    </Form>
  );
}
