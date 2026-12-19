import { Checkbox, Fieldset } from 'iu';
export default function Example() {
  return (
    <Fieldset legend="Notifications">
      <Checkbox label="Email" />
      <Checkbox label="Text message" />
    </Fieldset>
  );
}
