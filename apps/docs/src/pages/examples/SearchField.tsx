import { createSignal, For } from 'solid-js';
import { SearchField, Stack, Text } from 'iu';
export default function Example() {
  const [query, search] = createSignal('');
  const projects = ['Acorn', 'City guide', 'Field recordings'];
  const results = () => projects.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()));
  return (
    <Stack>
      <SearchField
        label="Search projects"
        placeholder="Project name"
        onSearch={search}
        onValueChange={(value) => {
          if (!value) search('');
        }}
      />
      <div aria-live="polite">
        <For each={results()} fallback={<Text size="sm">No matching projects</Text>}>
          {(name) => <Text as="p">{name}</Text>}
        </For>
      </div>
    </Stack>
  );
}
