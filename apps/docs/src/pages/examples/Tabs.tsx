import { Input, Stack, Switch, Tabs, Text } from 'iu';
export default function Example() {
  const sections = [
    {
      value: 'profile',
      label: 'Profile',
      content: (
        <Stack gap=".375em">
          <Input label="Display name" value="Mina Park" />
          <Text size="sm">mina@example.com</Text>
        </Stack>
      ),
    },
    {
      value: 'security',
      label: 'Security',
      content: (
        <Stack gap=".375em">
          <Switch label="Two-step sign-in" checked />
          <Text size="sm">Recovery email · m•••@example.com</Text>
        </Stack>
      ),
    },
  ];
  return <Tabs label="Settings" items={sections} />;
}
