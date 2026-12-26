import { createSignal, onCleanup } from 'solid-js';
import { Button, ChatMessageMetadata, Stack } from 'iu';
export default function Example() {
  const [status, set] = createSignal('Upload failed');
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  return (
    <Stack gap=".375em">
      <span>Cover proof.pdf</span>
      <Stack direction="row" align="center" wrap>
        <ChatMessageMetadata
          timestamp="2026-06-26T09:41Z"
          statusTone={status() === 'Upload failed' ? 'error' : 'normal'}
          status={status()}
        />
        {status() !== 'Delivered' && (
          <Button
            padding="fit"
            loading={status() === 'Sending'}
            onClick={() => {
              set('Sending');
              timer = setTimeout(() => set('Delivered'), 1100);
            }}
          >
            Retry
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
