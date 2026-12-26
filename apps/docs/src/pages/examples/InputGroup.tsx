import { InputGroup, TextField } from 'iu';
export default function Example() {
  return (
    <InputGroup leading="USD" trailing="per month">
      <TextField label="Budget" inputmode="decimal" defaultValue="2,400.00" />
    </InputGroup>
  );
}
