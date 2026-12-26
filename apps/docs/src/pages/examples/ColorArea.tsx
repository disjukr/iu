import { createSignal } from 'solid-js';
import { ColorArea, ColorField, Stack, parseColor } from 'iu';
export default function Example() {
  const [value, change] = createSignal(parseColor('#7048e8')!);
  return (
    <div style={{ 'max-width': '21em', 'margin-inline': 'auto' }}>
      <Stack gap="1em">
        <ColorArea label="Accent saturation and brightness" value={value()} onValueChange={change} />
        <ColorField label="Accent" value={value()} onValueChange={change} />
      </Stack>
    </div>
  );
}
