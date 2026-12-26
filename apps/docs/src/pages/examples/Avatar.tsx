import { Avatar, Stack, Text } from 'iu';
import { scenes } from './scenes';

const people = [
  { name: 'Mina Park', src: scenes[0].src, role: 'Editor' },
  { name: '윤', role: 'Illustrator' },
  { name: 'Alexander Hughes', src: 'data:,', role: 'Writer' },
];
export default function Example() {
  return (
    <Stack gap="1em">
      {people.map((person) => (
        <Stack direction="row" align="center" gap=".75em">
          <Avatar name={person.name} src={person.src} decorative />
          <Stack gap="0">
            <strong>{person.name}</strong>
            <Text muted size="sm">
              {person.role}
            </Text>
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
}
