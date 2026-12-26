import { createSignal } from 'solid-js';
import { ColorSlider, ColorSwatch, Stack, colorHex, parseColor } from 'iu';
export default function Example() {
  const [color, set] = createSignal(parseColor('#1971c2bf')!);
  const hex = () => colorHex(color());
  return (
    <Stack gap=".375em">
      <Stack direction="row" align="center">
        <ColorSwatch color={hex()} label="Current color" />
        <output>
          <bdi>{hex()}</bdi>
        </output>
      </Stack>
      <ColorSlider
        channel="hue"
        color={hex()}
        value={color().h}
        onValueChange={(h) => set({ ...color(), h })}
      />
      <ColorSlider
        channel="saturation"
        color={hex()}
        value={color().s}
        onValueChange={(s) => set({ ...color(), s })}
      />
      <ColorSlider
        channel="brightness"
        color={hex()}
        value={color().v}
        onValueChange={(v) => set({ ...color(), v })}
      />
      <ColorSlider
        channel="alpha"
        color={hex()}
        value={color().a}
        onValueChange={(a) => set({ ...color(), a })}
      />
    </Stack>
  );
}
