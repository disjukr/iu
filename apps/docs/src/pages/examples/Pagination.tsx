import { createSignal } from 'solid-js';
import { Pagination, Stack, Text } from 'iu';
export default function Example() {
  const [page, change] = createSignal(1);
  return (
    <Stack gap=".625em" align="center">
      <Pagination pages={24} value={page()} onValueChange={change} />
      <output>
        <Text size="sm">
          {(page() - 1) * 10 + 1}–{Math.min(237, page() * 10)} of 237 photos
        </Text>
      </output>
    </Stack>
  );
}
