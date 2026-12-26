import { createSignal } from 'solid-js';
import imageOff from '@iconify-icons/material-symbols/hide-image-outline';
import { Icon, Image, Skeleton, Stack, ToggleButton } from 'iu';
import { scenes } from './scenes';

export default function Example() {
  const [failed, setFailed] = createSignal(false);
  const image = scenes[2];
  return (
    <Stack align="start" gap=".875em">
      <Image
        src={failed() ? 'data:,' : image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        radius=".75em"
        placeholder={<Skeleton height="100%" />}
        fallback={
          <Stack align="center">
            <Icon icon={imageOff} size="1.5em" />
            Preview unavailable
          </Stack>
        }
      />
      <ToggleButton pressed={failed()} onPressedChange={setFailed}>
        Simulate error
      </ToggleButton>
    </Stack>
  );
}
