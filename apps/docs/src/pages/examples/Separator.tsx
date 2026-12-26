import notifications from '@iconify-icons/material-symbols/notifications-outline';
import language from '@iconify-icons/material-symbols/language';
import { Icon, Separator, Stack, Text } from 'iu';
export default function Example() {
  return (
    <Stack gap=".875em">
      <Stack direction="row" align="center" gap=".75em">
        <Icon icon={notifications} size="1.25em" />
        <Stack gap=".125em">
          <strong>Notifications</strong>
          <Text size="sm">Mentions only</Text>
        </Stack>
      </Stack>
      <Separator decorative inset="2em" />
      <Stack direction="row" align="center" gap=".75em">
        <Icon icon={language} size="1.25em" />
        <Stack gap=".125em">
          <strong>Language</strong>
          <Text size="sm">한국어</Text>
        </Stack>
      </Stack>
    </Stack>
  );
}
