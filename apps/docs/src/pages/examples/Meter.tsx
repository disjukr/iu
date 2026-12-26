import { createSignal } from 'solid-js';
import { Meter, Slider, Stack, Text } from 'iu';
export default function Example() {
  const [used, setUsed] = createSignal(68);
  return (
    <Stack>
      <Stack direction="row" align="baseline" justify="space-between" wrap>
        <strong>Storage</strong>
        <output style={{ 'font-variant-numeric': 'tabular-nums' }}>{used()} of 100 GB</output>
      </Stack>
      <Meter style={{ width: '100%' }} label="Disk usage" value={used()} low={85} high={95} optimum={10} />
      <Text as="p" size="sm" role="status">
        {used() >= 95
          ? 'Remove files to free up space.'
          : used() >= 85
            ? 'Storage is almost full.'
            : 100 - used() + ' GB available'}
      </Text>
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
