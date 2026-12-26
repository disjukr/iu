import { ColorWheel, Stack } from 'iu';
export default function Example() {
  return (
    <Stack align="center">
      <ColorWheel label="Accent hue" defaultValue={315} />
    </Stack>
  );
}
