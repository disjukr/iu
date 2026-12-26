import { createSignal } from 'solid-js';
import { Avatar, Indicator, Stack, Switch, Text, colors } from 'iu';
export default function Example() {
  const [online, change] = createSignal(true);
  const status = () => (online() ? 'Available' : 'Away');
  return (
    <Stack direction="row" align="center" wrap justify="space-between">
      <Stack direction="row" align="center">
        <Indicator position="bottom" label={status()} color={online() ? colors.teal[7] : colors.orange[6]}>
          <Avatar name="Mina Park" />
        </Indicator>
        <Stack gap="0">
          <strong>Mina Park</strong>
          <Text size="sm" aria-hidden="true">
            {status()}
          </Text>
        </Stack>
      </Stack>
      <Switch label="Online" checked={online()} onChange={(e) => change(e.currentTarget.checked)} />
    </Stack>
  );
}
