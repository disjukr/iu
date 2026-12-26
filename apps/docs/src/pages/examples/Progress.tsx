import { createSignal } from 'solid-js';
import { Button, Progress, Stack } from 'iu';
export default function Example() {
  const [value, setValue] = createSignal(40);
  return (
    <Stack align="start">
      <Stack direction="row" align="center" wrap>
        <Progress value={value()} label="Upload" />
        <Progress circular value={value()} label="Indexing" />
        <output>{value()}%</output>
      </Stack>
      <Button onClick={() => setValue(value() === 100 ? 0 : value() + 20)}>
        {value() === 100 ? 'Restart' : 'Advance'}
      </Button>
      <Stack direction="row" align="center" wrap>
        <Progress label="Connecting" />
        Connecting
      </Stack>
    </Stack>
  );
}
