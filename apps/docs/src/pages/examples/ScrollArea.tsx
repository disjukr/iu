import { ScrollArea, Stack, Switch } from 'iu';
export default function Example() {
  const topics = [
    'Mentions',
    'Replies',
    'Invitations',
    'New recordings',
    'Comments',
    'Transcripts',
    'Downloads',
    'Weekly recap',
  ];
  return (
    <Stack>
      <strong>Email notifications</strong>
      <ScrollArea label="Email notifications" height="10.5em">
        <Stack gap=".5em">
          {topics.map((topic, i) => (
            <Switch label={topic} checked={i % 3 === 0} />
          ))}
        </Stack>
      </ScrollArea>
    </Stack>
  );
}
