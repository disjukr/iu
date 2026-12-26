import { createSignal } from 'solid-js';
import { Button, Stack, Text, Virtualizer } from 'iu';
export default function Example() {
  const [first, start] = createSignal(100);
  const events = ['Imported tracks', 'Synced transcript', 'Checked levels', 'Added notes'];
  return (
    <Stack>
      <Stack direction="row" align="center" wrap justify="space-between">
        <strong>Activity</strong>
        <Button variant="ghost" disabled={!first()} onClick={() => start(first() - 20)}>
          Load earlier
        </Button>
      </Stack>
      <Virtualizer
        label="Activity"
        firstIndex={first()}
        count={10100 - first()}
        height={218}
        getRowHeight={(i, rowHeight) => (i % 4 === 0 ? 2 * rowHeight : rowHeight)}
      >
        {(i) => (
          <Stack gap=".125em">
            <Stack direction="row" justify="space-between" align="baseline">
              <span>{events[i % 4]}</span>
              <Text size="sm">#{i + 1}</Text>
            </Stack>
            {i % 4 === 0 && <Text size="sm">Field notes · 최종찬</Text>}
          </Stack>
        )}
      </Virtualizer>
    </Stack>
  );
}
