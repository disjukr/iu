import { MaskedField } from 'iu';
export default function Example() {
  return (
    <MaskedField
      label="US phone number"
      placeholder="555-012-3456"
      mask="###-###-####"
      autocomplete="tel-national"
    />
  );
}
