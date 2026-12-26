import bookmark from '@iconify-icons/material-symbols/bookmark';
import outline from '@iconify-icons/material-symbols/bookmark-outline';
import { createSignal } from 'solid-js';
import { Icon, Stack, Text, ToggleButton } from 'iu';
export default function Example() {
  const [saved, save] = createSignal(false);
  return (
    <Stack direction="row" justify="space-between" align="center" wrap>
      <Stack gap=".125em">
        <strong>Field recordings</strong>
        <Text size="sm">8 tracks · 42 min</Text>
      </Stack>
      <ToggleButton pressed={saved()} onPressedChange={save}>
        <Icon icon={saved() ? bookmark : outline} size="1.125em" /> Save
      </ToggleButton>
    </Stack>
  );
}
