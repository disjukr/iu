import { ColorSwatch, Stack, Text } from 'iu';
export default function Example() {
  return (
    <Stack gap=".875em">
      {[
        ['Paper', '#ffffff'],
        ['Ink', '#212529'],
        ['Ocean', '#1971c2'],
        ['Ocean, 50%', '#1971c280'],
        ['Transparent', '#00000000'],
      ].map(([name, color]) => (
        <Stack direction="row" align="center" justify="space-between" wrap>
          <Stack direction="row" align="center">
            <ColorSwatch color={color} label={name} />
            {name}
          </Stack>
          <Text size="sm">
            <bdi>{color}</bdi>
          </Text>
        </Stack>
      ))}
    </Stack>
  );
}
