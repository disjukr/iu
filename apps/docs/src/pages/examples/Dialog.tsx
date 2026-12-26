import { createSignal, For } from 'solid-js';
import { Button, Checkbox, Dialog, SearchField, Stack } from 'iu';
export default function Example() {
  const people = ['Mina Park', 'Jun Seo', 'Noah Chen', 'Alex Kim', 'Olive Han'];
  const [query, search] = createSignal('');
  const [selection, select] = createSignal<string[]>([]);
  const [members, save] = createSignal<string[]>(['Jun Seo']);
  const results = () => people.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()));
  return (
    <Stack direction="row" align="center" wrap justify="space-between">
      <Stack gap=".125em">
        <strong>Field notes</strong>
        <output>{members().length ? members().join(', ') : 'Private'}</output>
      </Stack>
      <Dialog
        trigger="Edit members"
        title="Project members"
        onOpenChange={(open) => {
          if (open) {
            search('');
            select(members());
          }
        }}
        actions={(close) => (
          <>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                save(selection());
                close();
              }}
            >
              Save members
            </Button>
          </>
        )}
      >
        <Stack>
          <SearchField
            aria-label="Search people"
            placeholder="Search people"
            value={query()}
            onValueChange={search}
          />
          <div style={{ display: 'grid', 'align-content': 'start', 'min-height': '11.25em' }}>
            <For each={results()} fallback={<p role="status">No matches</p>}>
              {(name) => (
                <Checkbox
                  label={name}
                  checked={selection().includes(name)}
                  onChange={(e) =>
                    select(
                      e.currentTarget.checked
                        ? [...selection(), name]
                        : selection().filter((x) => x !== name),
                    )
                  }
                />
              )}
            </For>
          </div>
        </Stack>
      </Dialog>
    </Stack>
  );
}
