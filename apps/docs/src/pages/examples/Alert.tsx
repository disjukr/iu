import { createSignal } from 'solid-js';
import cloud from '@iconify-icons/material-symbols/cloud-off-outline';
import { Alert, Icon, Stack, Textarea } from 'iu';
export default function Example() {
  const [offline, show] = createSignal(true);
  return (
    <Stack>
      {offline() && (
        <Alert
          title="You’re offline"
          icon={<Icon icon={cloud} size="1.25em" />}
          onDismiss={() => show(false)}
        >
          Keep editing. Changes will sync when you reconnect.
        </Alert>
      )}
      <Textarea label="Recording notes" rows={2} defaultValue="The first train passes at 5:40." />
    </Stack>
  );
}
