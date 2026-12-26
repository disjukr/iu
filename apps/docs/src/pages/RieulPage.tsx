import { For, createSignal } from 'solid-js';
import { Button, Heading, Icon, Paragraph, Stack, Text, glass } from 'iu';
import chevronRight from '@iconify-icons/material-symbols/chevron-right';
import { groups, screens } from '../rieul/screens';

export function RieulPage() {
  const [query, search] = createSignal('');
  const results = () =>
    screens.filter((entry) => entry.join(' ').toLowerCase().includes(query().trim().toLowerCase()));
  return (
    <section id="rieul-example">
      <Heading as="h1" size="xl">
        Rieul workspace
      </Heading>
      <Paragraph>
        Manage sample machines, view files and arrange tools in a shared{' '}
        <a href="#/components/dock-layout">DockLayout</a>. All changes stay in this example. No connections or
        programs run.
      </Paragraph>
      <Stack direction="row" wrap>
        <Button href="./rieul.html#/files" variant="primary">
          Open workspace
        </Button>
        <Button href="./rieul.html#/studio">Try three panes</Button>
        <Button href="./rieul.html#/floating">Try a floating pane</Button>
      </Stack>
      <iframe
        class={glass}
        src="./rieul.html#/files"
        loading="lazy"
        title="Interactive Rieul workspace"
        style={{ display: 'block', width: '100%', height: 'min(65vh, 36rem)', 'margin-block': '24px 12px' }}
      />
      <Paragraph>
        Drag a tab or the six-dot handle to an edge to split, or into another pane to merge. Drop in the
        center of its own pane to float. The handle also opens a menu. Press Ctrl+K or ⌘K in the workspace
        to change screens. On a phone, tap the grid in the upper right.
      </Paragraph>
      <Heading as="h2">Screens</Heading>
      <div class="filter-label">
        <label class="search-label" for="screen-search">
          Find an example
        </label>
        <Text role="status" size="sm">
          {results().length} of {screens.length}
        </Text>
      </div>
      <input
        class="search"
        type="search"
        id="screen-search"
        value={query()}
        onInput={(e) => search(e.currentTarget.value)}
      />
      <For each={groups}>
        {(group) => {
          const items = () => results().filter((entry) => entry[2] === group);
          return (
            <section hidden={!items().length}>
              <Heading as="h3">{group}</Heading>
              <div class={[glass, 'component-list']}>
                <For each={items()}>
                  {([id, label, , detail]) => (
                    <a class="component-card" href={'./rieul.html#/' + id}>
                      <strong>{label}</strong>
                      <span>{detail}</span>
                      <Icon icon={chevronRight} />
                    </a>
                  )}
                </For>
              </div>
            </section>
          );
        }}
      </For>
      {!results().length && <Paragraph>No matching screens.</Paragraph>}
    </section>
  );
}
