import { createSignal, For } from 'solid-js';
import { Button, Stack, VisuallyHidden } from 'iu';
export default function Example() {
  const [files, update] = createSignal(['report.pdf', 'notes.txt']);
  return (
    <Stack gap=".25em">
      <For each={files()} fallback={<p role="status">No files</p>}>
        {(name) => (
          <Stack direction="row" align="center" justify="space-between">
            <span>{name}</span>
            <Button variant="ghost" onClick={() => update(files().filter((file) => file !== name))}>
              Remove<VisuallyHidden> {name}</VisuallyHidden>
            </Button>
          </Stack>
        )}
      </For>
    </Stack>
  );
}
