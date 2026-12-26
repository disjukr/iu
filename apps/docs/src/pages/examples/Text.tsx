import { Icon, Stack, Text } from 'iu';
import headphones from '@iconify-icons/material-symbols/headphones';
export default function Example() {
  return (
    <Stack gap=".375em">
      <Text size="sm" muted>
        Field notes · 04
      </Text>
      <Text as="div" size="xl" lang="ko">
        <strong>한강의 아침</strong> Morning on the Han
      </Text>
      <Text size="sm" muted numeric>
        <Icon icon={headphones} /> 08:42 · Stereo · 48 kHz
      </Text>
    </Stack>
  );
}
