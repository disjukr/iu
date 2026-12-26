import { createSignal, For } from 'solid-js';
import { Stack, Tag, Text } from 'iu';
export default function Example() {
  const [nearby, setNearby] = createSignal(false);
  const [filters, setFilters] = createSignal(['Free parking', 'Pets allowed']);
  return (
    <Stack>
      <Stack direction="row" align="center" wrap>
        <Text size="sm">Location</Text>
        <Tag label="Seoul" />
      </Stack>
      <Stack direction="row" align="center" wrap>
        <Tag label="Near transit" selected={nearby()} onSelectedChange={setNearby} />
        <For each={filters()}>
          {(filter) => (
            <Tag label={filter} onRemove={() => setFilters(filters().filter((value) => value !== filter))} />
          )}
        </For>
      </Stack>
    </Stack>
  );
}
