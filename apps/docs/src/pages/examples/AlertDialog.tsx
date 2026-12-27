import { createSignal } from 'solid-js';
import { AlertDialog, Button, Stack } from 'iu';
export default function Example() {
  const [archived, archive] = createSignal(false);
  const [open, show] = createSignal(false);
  return (
    <Stack direction="row" align="center" wrap justify="space-between">
      <Stack gap=".125em">
        <strong>Field notes</strong>
        <output>{archived() ? 'Archived' : 'Active'}</output>
      </Stack>
      <Button
        aria-haspopup={archived() ? undefined : 'dialog'}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          if (archived()) archive(false);
          else show(true);
        }}
      >
        {archived() ? 'Restore' : 'Archive'}
      </Button>
      <AlertDialog
        open={open()}
        onOpenChange={show}
        title="Archive Field notes?"
        confirmLabel="Archive project"
        onConfirm={() => archive(true)}
      >
        This project will leave your workspace. You can restore it from the archive.
      </AlertDialog>
    </Stack>
  );
}
