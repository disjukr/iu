import { TimePicker } from 'iu';
export default function Example() {
  return (
    <TimePicker
      label="Studio booking"
      min="08:00"
      max="19:00"
      interval={15}
      defaultValue="10:10"
      isTimeDisabled={(t) => t === '10:15' || t === '10:30'}
    />
  );
}
