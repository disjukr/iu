import { createSignal } from 'solid-js';
import { PinInput, Stack, Text } from 'iu';
export default function Example() {
  const [complete, confirm] = createSignal(false);
  return (
    <Stack>
      <PinInput
        label="Verification code"
        name="code"
        length={6}
        onValueChange={() => confirm(false)}
        onComplete={() => confirm(true)}
      />
      <output>
        <Text size="sm">{complete() ? 'Code entered' : 'Sent to ••• ••• 4830'}</Text>
      </output>
    </Stack>
  );
}
