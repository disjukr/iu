import { Input, Stack, Switch, Tabs, Text } from 'iu';
export default function Example() {
  const sections = [
    {
      value: 'profile',
      label: 'Profile',
      content: (
        <Stack gap=".375em">
          <Input label="Display name" value="최종찬" />
          <Text size="sm">jongchan@example.com</Text>
        </Stack>
      ),
    },
    {
      value: 'security',
      label: 'Security',
      content: (
        <Stack gap=".375em">
          <Switch label="Two-step sign-in" checked />
          <Text size="sm">Recovery email · j•••@example.com</Text>
        </Stack>
      ),
    },
  ];
  return <Tabs label="Settings" items={sections} />;
}
