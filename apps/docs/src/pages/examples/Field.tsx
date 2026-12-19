import { Field, Input } from 'iu';
export default function Example() {
  return (
    <Field label="Username" description="Use letters and numbers." error="This name is taken.">
      {(attrs) => <Input {...attrs} value="sample" />}
    </Field>
  );
}
