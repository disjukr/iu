import { createSignal } from 'solid-js';
import { Button, Stack, Text } from 'iu';
export default function Example() {
  const [saved, save] = createSignal(false);
  return (
    <Stack gap="1.25em">
      <Stack gap=".25em">
        <strong>Field notes</strong>
        <Text size="sm">12 recordings from Seoul and Busan</Text>
      </Stack>
      <Stack direction="row" gap=".75em" rowGap=".375em" wrap align="center">
        <Button variant="primary" onClick={() => save(!saved())}>
          {saved() ? 'Remove from library' : 'Save to library'}
        </Button>
        <Button href="#/components/list" variant="ghost">
          Browse recordings
        </Button>
      </Stack>
    </Stack>
  );
}
