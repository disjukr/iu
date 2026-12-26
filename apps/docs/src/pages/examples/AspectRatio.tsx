import { AspectRatio, Grid, Stack, Text } from 'iu';
import { scenes } from './scenes';
export default function Example() {
  const scene = scenes[0];
  return (
    <Grid minWidth="9em" columns={2} gap="1.25em">
      {[16 / 9, 1].map((ratio, index) => (
        <Stack gap=".5em">
          <AspectRatio ratio={ratio}>
            <img
              src={scene.src}
              alt={scene.alt}
              style={{ 'border-radius': '.75em', 'object-position': '50% 60%' }}
            />
          </AspectRatio>
          <Text size="sm">{index ? 'Cover · 1:1' : 'Banner · 16:9'}</Text>
        </Stack>
      ))}
    </Grid>
  );
}
