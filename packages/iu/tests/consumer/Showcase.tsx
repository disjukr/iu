/// <reference types="vite/client" />
import { render } from '@solidjs/web';
import { root, Carousel, DataTable, Image, Markdown, TextField, ToggleButton, Stack, type JSX } from 'iu';
import 'iu/styles.css';
import './reset.css';

const demos = import.meta.glob<{ default: () => JSX.Element }>('./examples/*.tsx', { eager: true });
const name = location.search.slice(1);
const Demo = demos['./examples/' + name + '.tsx']?.default;
render(
  () => (
    <div class={root} id="showcase">
      {name === 'DelayedImage' ? (
        <Stack align="start">
          <Image
            ref={(el) => {
              el.dataset.ref = 'ready';
            }}
            src="/delayed.svg"
            alt="Landscape"
            width={240}
            height={135}
            placeholder="Loading preview"
          />
          <p>Below the preview</p>
        </Stack>
      ) : name === 'Slideshow' ? (
        <Carousel label="News" slides={['First','Second','Third']} autoPlay={1000} loop />
      ) : name === 'InteractiveTable' ? (
        <DataTable
          label="Files"
          selectable
          rows={[{ title: 'Notes', action: 'Open' }]}
          rowKey={(row) => row.title}
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'action', label: 'Action', render: (row) => <button type="button">{row.action}</button> },
          ]}
        />
      ) : Demo ? (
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
