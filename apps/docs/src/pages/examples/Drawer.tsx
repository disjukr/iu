import { createSignal, For } from 'solid-js';
import { Button, Checkbox, Drawer, Stack } from 'iu';
export default function Example() {
  const labels = ['Unread only', 'Assigned to me', 'Has attachments'];
  const [filters, apply] = createSignal<string[]>([]);
  const [draft, select] = createSignal<string[]>([]);
  return (
    <Stack direction="row" align="center" wrap justify="space-between">
      <output>{filters().join(' · ') || 'All messages'}</output>
      <Drawer
        title="Message filters"
        trigger="Show filters"
        edge="auto"
        onOpenChange={(open) => {
          if (open) select(filters());
        }}
        actions={(close) => (
          <>
            <Button variant="ghost" onClick={() => select([])}>
              Clear
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                apply(draft());
                close();
              }}
            >
              Apply filters
            </Button>
          </>
        )}
      >
        <Stack gap=".25em">
          <For each={labels}>
            {(label) => (
              <Checkbox
                label={label}
                checked={draft().includes(label)}
                onChange={(e) =>
                  select(e.currentTarget.checked ? [...draft(), label] : draft().filter((x) => x !== label))
                }
              />
            )}
          </For>
        </Stack>
      </Drawer>
    </Stack>
  );
}
