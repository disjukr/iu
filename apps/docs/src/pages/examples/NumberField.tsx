import { NumberField } from 'iu';
export default function Example() {
  return (
    <div style={{ 'max-inline-size': '13em', 'margin-inline': 'auto' }}>
      <NumberField label="Guests" min={1} max={6} defaultValue={2} steppers />
    </div>
  );
}
