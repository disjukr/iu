import { AspectRatio, Masonry, Stack, Text } from 'iu';
import { scenes } from './scenes';
export default function Example() {
  return (
    <Masonry columns={2} minWidth="7em" gap="1em">
      {scenes.slice(0, 4).map((scene, i) => (
        <Stack gap=".375em">
          <AspectRatio ratio={[0.85, 1.5, 1.5, 0.85][i]}>
            <img src={scene.src} alt={scene.alt} style={{ 'border-radius': '.625em' }} />
          </AspectRatio>
          <Text size="sm">{scene.title}</Text>
        </Stack>
      ))}
    </Masonry>
  );
}
