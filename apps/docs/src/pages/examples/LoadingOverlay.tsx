import { createSignal, onCleanup } from 'solid-js';
import { Button, LoadingOverlay, Stack, TextField, ToggleButton } from 'iu';
export default function Example() {
  const [busy, setBusy] = createSignal(false);
  let timer: ReturnType<typeof setTimeout>;
  onCleanup(() => clearTimeout(timer));
  return (
    <Stack gap="1.25em">
      <Stack direction="row" align="center" justify="space-between" wrap>
        <strong>Profile</strong>
        <ToggleButton
          pressed={busy()}
          onPressedChange={(v) => {
            clearTimeout(timer);
            setBusy(v);
          }}
        >
          Loading
        </ToggleButton>
      </Stack>
      <LoadingOverlay loading={busy()} showLabel label="Saving profile">
        <Stack align="start">
          <TextField label="Display name" defaultValue="Mina Park" />
          <Button
            variant="primary"
            onClick={() => {
              setBusy(true);
              timer = setTimeout(() => setBusy(false), 1200);
            }}
          >
            Save changes
          </Button>
        </Stack>
      </LoadingOverlay>
    </Stack>
  );
}
