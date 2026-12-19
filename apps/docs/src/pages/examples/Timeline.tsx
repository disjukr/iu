import { Timeline } from 'iu';
export default function Example() {
  return (
    <Timeline
      items={[
        { time: '09:00', content: 'Opened' },
        { time: '12:00', content: 'Resolved' },
      ]}
    />
  );
}
