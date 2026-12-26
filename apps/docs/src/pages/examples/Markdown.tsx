import { createSignal } from 'solid-js';
import { Button, Markdown, Stack } from 'iu';

const start = [
  '## Field recordings',
  'Three clips from the **west bank**. See the [track list](#/components/list).',
  '- Footbridge\n  - First train\n  - Evening rain\n- Ferry terminal',
  '| Format | Size |\n|---|---:|\n| WAV | 24 MB |\n| MP3 | 3 MB |',
  '> Use the smaller file for previews.',
  '```ts\nconst track =',
].join('\n\n');
const end = ' "First train";\nplay(track);\n```';

export default function Example() {
  const [done, setDone] = createSignal(false);
  return (
    <Stack gap="1em">
      <Markdown source={start + (done() ? end : '')} />
      <div>
        <Button onClick={() => setDone(!done())}>{done() ? 'Reset' : 'Finish code block'}</Button>
      </div>
    </Stack>
  );
}
