import { Grid, Stack, Text, AspectRatio } from 'iu';
import { scenes } from './scenes';
export default function Example() {
  return (
    <Grid columns={3} minWidth="9em" gap="1.125em">
      {scenes.map((scene) => (
        <Stack gap=".375em">
          <AspectRatio ratio={4 / 3}>
            <img src={scene.src} alt={scene.alt} style={{ 'border-radius': '.625em' }} />
          </AspectRatio>
          <Text size="sm">{scene.title}</Text>
        </Stack>
      ))}
    </Grid>
  );
}
