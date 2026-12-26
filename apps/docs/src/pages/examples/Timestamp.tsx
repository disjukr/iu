import { Stack, Timestamp, Text } from 'iu';
export default function Example() {
  const time = '2026-04-10T15:30:00Z';
  return (
    <Stack>
      <Stack direction="row" align="baseline" justify="space-between" wrap>
        <strong>Transcript updated</strong>
        <Timestamp value={time} timeZone="Asia/Seoul" relative />
      </Stack>
      <Text size="sm" lang="ko">
        <Timestamp value={time} timeZone="Asia/Seoul" locale="ko-KR" />
      </Text>
    </Stack>
  );
}
