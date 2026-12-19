import { createSignal } from 'solid-js';
import { SearchField, Stack } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  return (
    <Stack>
      <SearchField label="Search projects" onSearch={setText} />
      <output>{text()}</output>
    </Stack>
  );
}
