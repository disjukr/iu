import undo from '@iconify-icons/material-symbols/undo';
import redo from '@iconify-icons/material-symbols/redo';
import bold from '@iconify-icons/material-symbols/format-bold';
import italic from '@iconify-icons/material-symbols/format-italic';
import { createSignal } from 'solid-js';
import { Button, Icon, Separator, Stack, ToggleButton, Toolbar } from 'iu';
export default function Example() {
  const [history, setHistory] = createSignal([0, 1]);
  const [index, jump] = createSignal(1);
  const current = () => history()[index()];
  function toggle(bit: number) {
    setHistory([...history().slice(0, index() + 1), current() ^ bit]);
    jump(index() + 1);
  }
  return (
    <Stack align="start">
      <Toolbar label="Edit text">
        <Button variant="ghost" aria-label="Undo" disabled={!index()} onClick={() => jump(index() - 1)}>
          <Icon icon={undo} />
        </Button>
        <Button
          variant="ghost"
          aria-label="Redo"
          disabled={index() === history().length - 1}
          onClick={() => jump(index() + 1)}
        >
          <Icon icon={redo} />
        </Button>
        <Separator orientation="vertical" decorative />
        <ToggleButton
          variant="ghost"
          aria-label="Bold"
          pressed={!!(current() & 1)}
          onPressedChange={() => toggle(1)}
        >
          <Icon icon={bold} size="1.25em" />
        </ToggleButton>
        <ToggleButton
          variant="ghost"
          aria-label="Italic"
          pressed={!!(current() & 2)}
          onPressedChange={() => toggle(2)}
        >
          <Icon icon={italic} size="1.25em" />
        </ToggleButton>
      </Toolbar>
      <p
        style={{
          'font-weight': current() & 1 ? 700 : 400,
          'font-style': current() & 2 ? 'italic' : 'normal',
        }}
      >
        An evening in Seoul
      </p>
    </Stack>
  );
}
