import { createSignal } from 'solid-js';
import { Button, Result } from 'iu';
export default function Example() {
  const [done, complete] = createSignal(false);
  return (
    <Result
      status={done() ? 'success' : 'error'}
      title={done() ? '24 files imported' : '22 of 24 files imported'}
      actions={
        !done() && (
          <Button variant="primary" onClick={() => complete(true)}>
            Retry 2 files
          </Button>
        )
      }
    >
      {done()
        ? 'All recordings are in Field notes.'
        : 'The connection dropped while importing Station.wav and Harbor.wav.'}
    </Result>
  );
}
