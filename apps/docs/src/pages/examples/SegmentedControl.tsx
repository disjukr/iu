import { createSignal } from 'solid-js';
import { SegmentedControl, Stack, Text } from 'iu';
export default function Example() {
  const [period, choose] = createSignal('day');
  const options = [
    { value: 'day', label: 'Day', dates: 'May 14', time: '4h 20m' },
    { value: 'week', label: 'Week', dates: 'May 12–18', time: '21h 05m' },
    { value: 'month', label: 'Month', dates: 'May', time: '86h 45m' },
  ];
  const view = () => options.find((option) => option.value === period())!;
  return (
    <Stack align="center">
      <SegmentedControl label="Time range" value={period()} onValueChange={choose} options={options} />
      <output>
        <strong>{view().time}</strong> <Text size="sm">worked · {view().dates}</Text>
      </output>
    </Stack>
  );
}
