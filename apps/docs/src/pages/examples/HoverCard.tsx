import { Avatar, HoverCard, Link, Stack, Text } from 'iu';
export default function Example() {
  return (
    <Stack direction="row" align="center" gap=".25em" wrap>
      <Text size="sm">Last edited by</Text>
      <HoverCard label="Profile" trigger="최종찬">
        <Stack>
          <Stack direction="row" align="center">
            <Avatar name="최종찬" />
            <Stack gap="0">
              <strong>최종찬</strong>
              <Text size="sm">Design systems team</Text>
            </Stack>
          </Stack>
          <Link href="mailto:jongchan@example.org">jongchan@example.org</Link>
        </Stack>
      </HoverCard>
    </Stack>
  );
}
