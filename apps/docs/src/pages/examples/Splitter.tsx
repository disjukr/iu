import { createSignal } from 'solid-js';
import { Button, Splitter, Stack, Text } from 'iu';
export default function Example() {
  const [index, select] = createSignal(0);
  const items = [
    ['Rain', 'Drops on the glass roof of a quiet station.'],
    ['Market', 'Vendors opening their stalls before sunrise.'],
    ['Harbor', 'Gulls calling over the ferry engine.'],
  ];
  return (
    <Splitter
      label="Reading width"
      min={30}
      max={70}
      height="13.5em"
      first={
        <Stack align="start" gap=".25em">
          {items.map(([title], i) => (
            <Button
              variant={index() === i ? 'secondary' : 'ghost'}
              padding="fit"
              aria-pressed={index() === i ? 'true' : 'false'}
              onClick={() => select(i)}
            >
              {title}
            </Button>
          ))}
        </Stack>
      }
      second={
        <Stack gap=".5em">
          <strong>{items[index()][0]}</strong>
          <Text size="sm">{items[index()][1]}</Text>
        </Stack>
      }
    />
  );
}
