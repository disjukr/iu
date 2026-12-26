import { Collapsible, Stack, Text } from 'iu';
export default function Example() {
  return (
    <Stack gap=".25em">
      <Stack direction="row" justify="space-between" wrap>
        <strong>Studio lease.pdf</strong>
        <Text size="sm">2.6 MB</Text>
      </Stack>
      <Collapsible label="Details">
        <Stack gap=".25em">
          <Text>Last updated on Monday.</Text>
          <Text size="sm">Uploaded by Mina Park · 12 pages</Text>
        </Stack>
      </Collapsible>
    </Stack>
  );
}
