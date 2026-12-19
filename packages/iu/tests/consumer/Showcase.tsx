/// <reference types="vite/client" />
import { render } from '@solidjs/web';
import { root, Markdown, TextField, ToggleButton, Stack, type JSX } from 'iu';
import 'iu/styles.css';
import './reset.css';

const demos = import.meta.glob<{ default: () => JSX.Element }>('./examples/*.tsx', { eager: true });
const name = location.search.slice(1);
const Demo = demos['./examples/' + name + '.tsx']?.default;
render(
  () => (
    <div class={root} id="showcase">
      {Demo ? (
        <Demo />
      ) : (
        <Stack>
          <TextField label="Fixed" value="unchanged" />
          <ToggleButton pressed={false}>Controlled</ToggleButton>
          <Markdown
            source={
              '<img src=x onerror=alert(1)>\n\n[bad](javascript:alert(1))\n\n[good](https://example.org)'
            }
          />
        </Stack>
      )}
    </div>
  ),
  document.getElementById('app')!,
);
