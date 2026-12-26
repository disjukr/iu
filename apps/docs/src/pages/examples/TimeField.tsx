import { TimeField } from 'iu';
export default function Example() {
  return <TimeField label="Office hours" step={900} range defaultValue={['09:00', '17:30']} />;
}
