import { KeyboardKey, Stack, Text } from 'iu';
export default function Example() {
  return (
    <Stack gap=".625em">
      <Stack direction="row" justify="space-between" align="center" wrap>
        <Text>Save</Text>
        <Stack direction="row" gap=".25em">
          <KeyboardKey>⌘</KeyboardKey>
          <KeyboardKey>S</KeyboardKey>
        </Stack>
      </Stack>
      <Stack direction="row" justify="space-between" align="center" wrap>
        <Text>Save as</Text>
        <Stack direction="row" gap=".25em">
          <KeyboardKey>Ctrl</KeyboardKey>
          <KeyboardKey>Shift</KeyboardKey>
          <KeyboardKey>S</KeyboardKey>
        </Stack>
      </Stack>
    </Stack>
  );
}
