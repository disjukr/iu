import { InputGroup, TextField } from 'iu';
export default function Example() {
  return (
    <InputGroup leading="USD" trailing="per month">
      <TextField label="Budget" type="number" />
    </InputGroup>
  );
}
