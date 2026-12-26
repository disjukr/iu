import { createSignal } from 'solid-js';
import { Button, ColorPicker, ColorSwatch, Stack, Text, colorHex, parseColor } from 'iu';
export default function Example() {
  const [saved, save] = createSignal(parseColor('#1971c2')!);
  const [color, preview] = createSignal(saved());
  const changed = () => colorHex(color()) !== colorHex(saved());
  return (
    <div style={{ 'max-width': '21em', 'margin-inline': 'auto' }}>
      <Stack gap="1em">
        <Stack direction="row" align="center" wrap gap="1.25em">
          <Stack direction="row" align="center" gap=".5em">
            <ColorSwatch label={colorHex(saved())} color={colorHex(saved())} />
            <Text size="sm">Saved</Text>
          </Stack>
          <Stack direction="row" align="center" gap=".5em">
            <ColorSwatch label={colorHex(color())} color={colorHex(color())} />
            <Text size="sm">Preview</Text>
          </Stack>
        </Stack>
        <ColorPicker
          alpha
          value={color()}
          onValueChange={preview}
          swatches={['#1971c2', '#087f5b', '#e8590c', '#ffffff', '#212529', '#1971c280']}
        />
        <Stack direction="row" justify="end">
          <Button variant="ghost" disabled={!changed()} onClick={() => preview(saved())}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!changed()} onClick={() => save(color())}>
            Apply
          </Button>
        </Stack>
      </Stack>
    </div>
  );
}
