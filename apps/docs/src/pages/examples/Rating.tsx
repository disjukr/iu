import { createSignal } from 'solid-js';
import { Rating, Stack, Text } from 'iu';
export default function Example() {
  const [score, rate] = createSignal(3);
  return (
    <Stack gap=".375em" align="center">
      <strong>How was your stay?</strong>
      <Rating label="Your stay" value={score()} onValueChange={rate} />
      <output>
        <Text size="sm">{['Poor', 'Fair', 'Good', 'Very good', 'Excellent'][score() - 1]}</Text>
      </output>
    </Stack>
  );
}
