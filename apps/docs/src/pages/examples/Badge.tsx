import { Badge, Stack } from 'iu';
export default function Example() {
  return (
    <Stack gap="1em">
      <strong>Deliveries</strong>
      {['Rotterdam to Oslo', 'Porto to Dublin', 'Antwerp to Bergen', 'Lisbon to Cork'].map((route, index) => (
        <Stack direction="row" align="center" justify="space-between" wrap>
          <span>{route}</span>
          {index === 2 && <Badge tone="danger">Delayed</Badge>}
        </Stack>
      ))}
    </Stack>
  );
}
