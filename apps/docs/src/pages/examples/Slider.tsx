import { Slider, Stack } from 'iu';
export default function Example() {
  return (
    <Stack gap=".875em">
      <Slider
        label="Nightly rate"
        min={0}
        max={400}
        step={5}
        defaultValue={[80, 265]}
        formatValue={(price) => '$' + price}
      />
      <Slider
        label="Distance to station"
        max={10}
        step={0.5}
        defaultValue={3}
        formatValue={(distance) => distance + ' km'}
      />
    </Stack>
  );
}
