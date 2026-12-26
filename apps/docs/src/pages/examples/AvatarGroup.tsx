import { AvatarGroup, Stack, Text } from 'iu';
import { scenes } from './scenes';

const people = [
  'Mina Park',
  'Space Studio',
  '윤',
  'Rae Lee',
  'Alex Kim',
  'Hana Choi',
  '정하늘',
  'Amira Ibrahim',
  'Iris Chen',
  'Sam Woods',
  'Theo Lang',
  '앨리스',
  'Silvia Rossi',
].map((name, i) => ({ name, src: i === 0 ? scenes[0].src : i === 1 ? scenes[4].src : undefined }));
export default function Example() {
  return (
    <Stack gap=".75em">
      <Text size="sm" muted>
        {people.length} contributors
      </Text>
      <AvatarGroup label="Contributors" items={people} max={3} />
    </Stack>
  );
}
