import { createSignal } from 'solid-js';
import { Button, Checkbox, FocusTrap, Stack, TextField } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  const [extra, add] = createSignal(false);
  const [name, rename] = createSignal('Field notes');
  const stop = () => setOn(false);
  return (
    <Stack align="start">
      <Button
        onClick={(e) => {
          e.currentTarget.focus();
          setOn(true);
        }}
      >
        Start editing
      </Button>
      {on() && (
        <FocusTrap onEscape={stop}>
          <Stack align="start">
            <TextField label="Title" value={name()} onValueChange={rename} />
            <Checkbox
              label="Add a subtitle"
              checked={extra()}
              onChange={(e) => add(e.currentTarget.checked)}
            />
            {extra() && (
              <TextField
                label="Subtitle"
                onKeyDown={(e) => {
                  if (e.key === 'Delete' && !e.currentTarget.value) add(false);
                }}
              />
            )}
            <Button variant="primary" onClick={stop}>
              Finish
            </Button>
          </Stack>
        </FocusTrap>
      )}
      {!on() && <output>{name()}</output>}
    </Stack>
  );
}
