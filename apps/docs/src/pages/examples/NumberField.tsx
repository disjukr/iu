import { NumberField } from 'iu';
export default function Example() {
  return <NumberField label="Quantity" min={1} max={20} defaultValue={3} steppers />;
}
