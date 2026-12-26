import { createSignal, Show } from 'solid-js';
import { Button, Stack, Timer } from 'iu';
export default function Example() {
  const [running, start] = createSignal(true);
  const [sequence, reset] = createSignal(1);
  return (
    <Stack direction="row" align="center" justify="space-between" gap="1em" wrap>
      <span style={{ 'font-size': '1.625em' }}>
        <Show when={sequence()} keyed>
          {(id) => <Timer elapsed={id === 1 ? 3598000 : 0} running={running()} label="Elapsed time" />}
        </Show>
      </span>
      <Stack direction="row" align="center" gap=".25em">
        <Button onClick={() => start(!running())}>{running() ? 'Pause' : 'Resume'}</Button>
        <Button
          variant="ghost"
          onClick={() => {
            start(false);
            reset(sequence() + 1);
          }}
        >
          Reset
        </Button>
      </Stack>
    </Stack>
  );
}
