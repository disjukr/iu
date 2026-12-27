import { createSignal } from 'solid-js';
import { Button, Dialog, Presence, Stack, TextField } from 'iu';

export default function Example() {
  const [folder, rename] = createSignal('Field notes');
  const [editing, edit] = createSignal<string>();
  const close = () => edit(undefined);
  return (
    <Stack direction="row" align="center" justify="space-between" wrap>
      <output>{folder()}</output>
      <Button
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          edit(folder());
        }}
      >
        Rename folder
      </Button>
      <Presence when={editing()}>
        {(name, bindings) => {
          const [draft, write] = createSignal(name);
          return (
            <Dialog
              {...bindings}
              title={'Rename ' + name}
              onOpenChange={close}
              actions={() => (
                <>
                  <Button variant="ghost" onClick={close}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    disabled={!draft().trim()}
                    onClick={() => {
                      rename(draft().trim());
                      close();
                    }}
                  >
                    Rename
                  </Button>
                </>
              )}
            >
              <TextField label="Folder name" value={draft()} onValueChange={write} />
            </Dialog>
          );
        }}
      </Presence>
    </Stack>
  );
}
