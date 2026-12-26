import { createSignal } from 'solid-js';
import { Button, Progress, Stack, Text } from 'iu';
export default function Example() {
  const [value, advance] = createSignal(40);
  return (
    <Stack gap="1.25em">
      <Stack gap=".5em">
        <Stack direction="row" align="center" justify="space-between">
          <strong>Market.wav</strong>
          <output style={{ 'font-variant-numeric': 'tabular-nums' }}>{value()}%</output>
        </Stack>
        <Progress label="Upload" value={value()} />
      </Stack>
      <Stack direction="row" align="center" justify="space-between" wrap>
        <Stack direction="row" align="center">
          <Progress label="Indexing" circular value={value()} />
          <Text size="sm">{value() === 100 ? 'Indexed' : 'Indexing audio'}</Text>
        </Stack>
        <Button onClick={() => advance(value() === 100 ? 0 : value() + 20)}>
          {value() === 100 ? 'Restart' : 'Advance'}
        </Button>
      </Stack>
      <Stack gap=".5em">
        <Text size="sm">Connecting to backup…</Text>
        <Progress label="Connecting" />
      </Stack>
    </Stack>
  );
}
