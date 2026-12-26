import { DateField } from 'iu';
export default function Example() {
  return (
    <DateField label="Stay" range required min="2024-01-01" defaultValue={['2024-02-28', '2024-03-02']} />
  );
}
