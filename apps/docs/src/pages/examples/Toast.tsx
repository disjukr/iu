import { createSignal } from 'solid-js';
import { Button, Stack, Toast } from 'iu';
export default function Example() {
  const [open, show] = createSignal(false);
  const [archived, count] = createSignal(0);
  return (
    <>
      <Stack direction="row" align="center" justify="space-between" wrap>
        <span>{12 - archived()} recordings</span>
        <Button
          disabled={archived() === 12}
          onClick={() => {
            count(archived() + 1);
            show(true);
          }}
        >
          Archive next
        </Button>
      </Stack>
      <Toast open={open()} onOpenChange={show} noticeKey={archived()}>
        <span>{archived() === 1 ? 'Recording archived' : archived() + ' recordings archived'}</span>
        <Button
          variant="ghost"
          padding="fit"
          onClick={() => {
            count(0);
            show(false);
          }}
        >
          Undo
        </Button>
      </Toast>
    </>
  );
}
