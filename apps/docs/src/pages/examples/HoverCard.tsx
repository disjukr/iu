import { Avatar, HoverCard, Link, Stack, Text } from 'iu';
export default function Example() {
  return (
    <Stack direction="row" align="center" gap=".25em" wrap>
      <Text size="sm">Last edited by</Text>
      <HoverCard label="Profile" trigger="Mina Park">
        <Stack>
          <Stack direction="row" align="center">
            <Avatar name="Mina Park" />
            <Stack gap="0">
              <strong>Mina Park</strong>
              <Text size="sm">Design systems team</Text>
            </Stack>
          </Stack>
          <Link href="mailto:mina@example.org">mina@example.org</Link>
        </Stack>
      </HoverCard>
    </Stack>
  );
}
