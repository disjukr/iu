import { createSignal } from 'solid-js';
import { Button, Stack, Stepper, TextField, Text } from 'iu';
export default function Example() {
  const [step, move] = createSignal(1);
  const [name, rename] = createSignal('Mina Park');
  const [address, update] = createSignal('48 Maple Street');
  const [day, schedule] = createSignal('Friday');
  return (
    <Stack gap="1.25em">
      <Stepper
        steps={['Recipient', 'Address', 'Delivery', 'Review']}
        linear
        value={step()}
        onValueChange={move}
      />
      {step() === 0 && <TextField label="Full name" value={name()} onValueChange={rename} />}
      {step() === 1 && <TextField label="Street address" value={address()} onValueChange={update} />}
      {step() === 2 && <TextField label="Preferred day" value={day()} onValueChange={schedule} />}
      {step() === 3 && (
        <Text>
          {name()} · {address()} · {day()}
        </Text>
      )}
      <Stack direction="row" justify="space-between">
        <Button variant="ghost" disabled={!step()} onClick={() => move(step() - 1)}>
          Back
        </Button>
        {step() < 3 && (
          <Button variant="primary" onClick={() => move(step() + 1)}>
            Continue
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
