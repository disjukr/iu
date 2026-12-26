import { createSignal } from 'solid-js';
import { Meter, Slider, Stack } from 'iu';
export default function Example() {
  const [used, setUsed] = createSignal(68);
  return (
    <Stack>
      <Meter style={{ width: '100%' }} label="Disk usage" value={used()} low={20} high={85} optimum={10} />
      <Slider
        label="Storage used (GB)"
        value={used()}
        onValueChange={(value) => {
          if (typeof value === 'number') setUsed(value);
        }}
      />
    </Stack>
  );
}
