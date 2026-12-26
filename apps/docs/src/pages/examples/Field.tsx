import { createSignal } from 'solid-js';
import { Field, TextField } from 'iu';
export default function Example() {
  const [handle, change] = createSignal('mina');
  const issue = () =>
    handle().toLowerCase() === 'mina'
      ? 'Already taken. Try mina27.'
      : /^[a-z0-9]{3,20}$/i.test(handle())
        ? undefined
        : 'Use 3–20 letters or numbers.';
  return (
    <Field label="Username" error={issue()} description={!issue() ? 'Your public profile name' : undefined}>
      {(attrs) => <TextField {...attrs} value={handle()} onValueChange={change} autocomplete="username" />}
    </Field>
  );
}
