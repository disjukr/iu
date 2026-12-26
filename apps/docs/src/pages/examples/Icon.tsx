import add from '@iconify-icons/material-symbols/add';
import search from '@iconify-icons/material-symbols/search';
import close from '@iconify-icons/material-symbols/close';
import { createSignal } from 'solid-js';
import { Button, Code, CopyButton, Icon, Stack, Text } from 'iu';

const symbols = { add, search, close };
export default function Example() {
  const [selected, choose] = createSignal('search');
  return (
    <Stack align="center">
      {['1em', '1.25em'].map((size, i) => (
        <Stack direction="row" align="center" gap=".5em" wrap>
          <Text numeric muted size="sm">
            {i === 0 ? 16 : 20} px
          </Text>
          {Object.entries(symbols).map(([name, icon]) => (
            <Button
              variant="ghost"
              padding="custom"
              style={{ width: '2.5em', height: '2.5em' }}
              aria-label={'Inspect ' + name + ' at ' + size}
              title={name}
              onClick={() => choose(name)}
            >
              <Icon icon={icon} size={size} />
            </Button>
          ))}
        </Stack>
      ))}
      <Stack direction="row" align="center" gap=".375em">
        <Code>{selected()}</Code>
        <CopyButton
          variant="ghost"
          padding="fit"
          text={'@iconify-icons/material-symbols/' + selected()}
          aria-label="Copy icon import path"
        />
      </Stack>
    </Stack>
  );
}
