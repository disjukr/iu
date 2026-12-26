import { createSignal } from 'solid-js';
import { Button, Stack, StatusDot } from 'iu';

export default function Example() {
  const [connected, setConnected] = createSignal(true);
  return (
    <Stack direction="row" align="center" justify="space-between" wrap>
      <StatusDot
        showLabel
        tone={connected() ? 'success' : 'warning'}
        pulse={!connected()}
        label={connected() ? 'Studio Mac connected' : 'Waiting for Studio Mac'}
      />
      <Button onClick={() => setConnected(!connected())}>{connected() ? 'Disconnect' : 'Connect'}</Button>
    </Stack>
  );
}
