import { createSignal, Show } from 'solid-js';
import { ImageCropper, SegmentedControl, Stack, type Crop } from 'iu';
import { scenes } from './scenes';

export default function Example() {
  const image = scenes[3];
  const [format, choose] = createSignal('square');
  const [result, apply] = createSignal<Crop>();
  return (
    <Stack>
      <SegmentedControl
        options={[
          { label: 'Free', value: 'free' },
          { label: 'Square', value: 'square' },
          { label: '16:9', value: 'wide' },
        ]}
        label="Aspect ratio"
        value={format()}
        onValueChange={(v) => {
          choose(v);
          apply(undefined);
        }}
      />
      <ImageCropper
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        aspectRatio={format() === 'square' ? 1 : format() === 'wide' ? 16 / 9 : undefined}
        onValueChange={() => apply(undefined)}
        onCrop={apply}
      />
      <Show when={result()} keyed>
        {(rect) => (
          <Stack direction="row" align="center" gap=".875em">
            <svg
              role="img"
              aria-label="Cropped preview"
              width={(80 * rect.width) / Math.max(rect.width, rect.height)}
              height={(80 * rect.height) / Math.max(rect.width, rect.height)}
              viewBox={[rect.x, rect.y, rect.width, rect.height].join(' ')}
            >
              <image href={image.src} width={image.width} height={image.height} />
            </svg>
            <output dir="ltr">
              {rect.width} × {rect.height} px · x {rect.x}, y {rect.y}
            </output>
          </Stack>
        )}
      </Show>
    </Stack>
  );
}
