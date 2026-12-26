import { createSignal } from 'solid-js';
import { Calendar, Stack, Text, type DateSelection } from 'iu';
export default function Example() {
  const [stay, select] = createSignal<DateSelection>(['2026-06-10', '2026-06-14']);
  const nights = () => {
    const [start, end] = stay();
    return !end ? 'Choose a check-out date' : (Date.parse(end) - Date.parse(start)) / 86400000 + ' nights';
  };
  return (
    <Stack align="center">
      <Calendar label="Stay" range value={stay()} onValueChange={select} />
      <output>
        <Text size="sm">{nights()}</Text>
      </output>
    </Stack>
  );
}
