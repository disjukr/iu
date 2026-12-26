import { DateTimePicker } from 'iu';
export default function Example() {
  return (
    <DateTimePicker
      label="Recording"
      timeZone="Asia/Seoul"
      interval={30}
      range
      defaultValue={['2026-06-10T23:30', '2026-06-11T01:00']}
    />
  );
}
