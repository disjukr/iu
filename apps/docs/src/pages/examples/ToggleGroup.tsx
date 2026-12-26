import { createSignal } from 'solid-js';
import { Stack, ToggleGroup } from 'iu';
export default function Example() {
  const [marks, setMarks] = createSignal<readonly string[]>(['bold']);
  const [alignment, align] = createSignal<readonly string[]>(['center']);
  return (
    <Stack gap="1em">
      <Stack direction="row" wrap>
        <ToggleGroup
          label="Formatting"
          multiple
          value={marks()}
          onValueChange={setMarks}
          options={[
            { value: 'bold', label: 'Bold' },
            { value: 'italic', label: 'Italic' },
          ]}
        />
        <ToggleGroup
          label="Alignment"
          value={alignment()}
          onValueChange={align}
          options={[
            { value: 'start', label: 'Start' },
            { value: 'center', label: 'Center' },
            { value: 'end', label: 'End' },
          ]}
        />
      </Stack>
      <p
        style={{
          'text-align': alignment()[0] === 'center' ? 'center' : alignment()[0] === 'end' ? 'end' : 'start',
          'font-weight': marks().includes('bold') ? 700 : 400,
          'font-style': marks().includes('italic') ? 'italic' : 'normal',
        }}
      >
        An evening in Seoul
      </p>
    </Stack>
  );
}
