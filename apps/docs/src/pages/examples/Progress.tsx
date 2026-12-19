import { Progress, Stack } from 'iu';
export default function Example() {
  return (
    <Stack>
      <Progress value={64} label="Upload" />
      <Progress circular value={42} label="Indexing" />
      <Progress label="Connecting" />
    </Stack>
  );
}
