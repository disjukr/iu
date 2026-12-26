import { createSignal } from 'solid-js';
import { ImageViewer, focusRing } from 'iu';
import { scenes } from './scenes';

export default function Example() {
  const images = [scenes[0], scenes[4], scenes[1]];
  const [open, show] = createSignal(false);
  const [index, select] = createSignal(0);
  return (
    <>
      <div
        style={{
          display: 'grid',
          'grid-template-columns': 'minmax(0,2fr) minmax(0,1fr)',
          gap: '.5em',
          'aspect-ratio': '8/5',
        }}
      >
        {images.map((image, i) => (
          <button
            type="button"
            class={focusRing}
            style={{
              background: 'transparent',
              'border-radius': '.75em',
              cursor: 'zoom-in',
              'grid-row': i === 0 ? 'span 2' : undefined,
              position: 'relative',
            }}
            aria-label={i === 0 ? 'Open gallery' : 'Open ' + image.title}
            title={image.title}
            aria-haspopup="dialog"
            onClick={(e) => {
              e.currentTarget.focus({ preventScroll: true });
              select(i);
              show(true);
            }}
          >
            <img
              src={image.src}
              alt=""
              width={image.width}
              height={image.height}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                'object-fit': 'cover',
                'border-radius': 'inherit',
              }}
            />
          </button>
        ))}
      </div>
      <ImageViewer
        title={images[index()].title}
        images={images}
        value={index()}
        onValueChange={select}
        open={open()}
        onOpenChange={show}
      />
    </>
  );
}
