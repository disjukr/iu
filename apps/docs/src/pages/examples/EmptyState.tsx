import { createSignal, For } from 'solid-js';
import searchOff from '@iconify-icons/material-symbols/search-off';
import { Button, EmptyState, Icon, SearchField, Stack } from 'iu';
export default function Example() {
  const [query, search] = createSignal('Winter');
  const files = ['Morning market.wav', 'Night train.wav', 'Summer storm.wav'];
  let input: HTMLInputElement;
  return (
    <Stack>
      <strong>Recordings</strong>
      <SearchField
        aria-label="Search recordings"
        ref={(el) => {
          input = el;
        }}
        value={query()}
        onValueChange={search}
      />
      <For
        each={files.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()))}
        fallback={
          <EmptyState
            icon={<Icon icon={searchOff} size="2em" />}
            title="No matching recordings"
            actions={
              <Button
                onClick={() => {
                  search('');
                  input.focus();
                }}
              >
                Show all recordings
              </Button>
            }
          >
            Try a different file name.
          </EmptyState>
        }
      >
        {(name) => <p>{name}</p>}
      </For>
    </Stack>
  );
}
