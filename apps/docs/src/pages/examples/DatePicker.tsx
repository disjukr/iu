import { DatePicker } from 'iu';
export default function Example() {
  return (
    <DatePicker
      label="Start date"
      weekStartsOn={1}
      defaultValue="2026-06-10"
      isDateDisabled={(day) => day === '2026-06-12'}
    />
  );
}
