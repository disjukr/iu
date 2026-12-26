import { RadioGroup, Radio, Stack } from 'iu';
export default function Example() {
  return (
    <Stack gap="1.375em">
      <RadioGroup name="frequency" legend="Email digest">
        <Radio value="daily" label="Every weekday" />
        <Radio value="weekly" label="Every Monday" />
      </RadioGroup>
      <RadioGroup name="time" legend="Delivery time">
        <Radio value="09" label="9:00 AM" checked />
        <Radio value="18" label="6:00 PM" />
      </RadioGroup>
    </Stack>
  );
}
