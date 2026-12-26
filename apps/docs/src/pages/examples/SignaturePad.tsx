import { createSignal } from 'solid-js';
import { Button, SegmentedControl, SignaturePad, Stack, TextField, type Signature } from 'iu';
export default function Example() {
  const [mode, change] = createSignal('draw');
  const [strokes, update] = createSignal<Signature>([]);
  const [name, type] = createSignal('');
  const [image, save] = createSignal('');
  return (
    <Stack gap="1em">
      <SegmentedControl
        label="Signature method"
        value={mode()}
        onValueChange={change}
        options={[
          { value: 'draw', label: 'Draw' },
          { value: 'type', label: 'Type' },
        ]}
      />
      {mode() === 'draw' ? (
        <>
          <SignaturePad
            label="Draw your signature"
            value={strokes()}
            name="signature"
            onValueChange={(value) => {
              update(value);
              save('');
            }}
            onSave={save}
          />
          {image() && (
            <Button href={image()} download="signature.png">
              Download PNG
            </Button>
          )}
        </>
      ) : (
        <TextField
          label="Full name"
          autocomplete="name"
          value={name()}
          name="signature"
          onValueChange={type}
        />
      )}
    </Stack>
  );
}
