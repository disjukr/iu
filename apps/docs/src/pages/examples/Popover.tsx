import { KeyboardKey, Link, Popover, Stack } from 'iu';
export default function Example() {
  return (
    <Popover label="Keyboard help" trigger="Shortcuts">
      <Stack gap=".75em">
        <strong>Keyboard shortcuts</strong>
        <Stack direction="row" justify="space-between" align="center">
          Rename <KeyboardKey>F2</KeyboardKey>
        </Stack>
        <Stack direction="row" justify="space-between" align="center">
          Dismiss <KeyboardKey>Esc</KeyboardKey>
        </Stack>
        <Link href="#/components/keyboard-key">All key examples</Link>
      </Stack>
    </Popover>
  );
}
