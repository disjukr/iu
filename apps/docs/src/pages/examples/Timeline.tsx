import { Timeline } from 'iu';
export default function Example() {
  return (
    <Timeline
      items={[
        { time: 'Jun 14, 09:10', dateTime: '2026-06-14T09:10', content: 'Jun uploaded the first cut.' },
        { time: 'Jun 14, 10:35', dateTime: '2026-06-14T10:35', content: 'Mina approved the transcript.' },
        {
          time: 'Jun 14, 11:20',
          dateTime: '2026-06-14T11:20',
          current: true,
          content: (
            <>
              <strong>Changes requested</strong>
              <p>Remove the last 12 seconds of silence.</p>
            </>
          ),
        },
      ]}
    />
  );
}
