import { createSignal } from 'solid-js';
import darkMode from '@iconify-icons/material-symbols/dark-mode';
import lightMode from '@iconify-icons/material-symbols/light-mode';
import download from '@iconify-icons/material-symbols/download';
import expand from '@iconify-icons/material-symbols/open-in-full';
import { Button, Carousel, Heading, Icon, Image, ImageViewer, Paragraph, Text, glass, root } from 'iu';
import { scenes } from './examples/scenes';

function Prints() {
  const [index, select] = createSignal(0);
  const [open, show] = createSignal(false);
  const print = () => scenes[index()];
  const slides = scenes.map((image) => (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      class="print-art"
      draggable="false"
    />
  ));

  return (
    <div class="print-gallery">
      <Carousel label="Print collection" value={index()} onValueChange={select} slides={slides} loop />
      <div class={[glass, 'print-tools']}>
        <div class="print-label">
          <strong>{print().title}</strong>
          <Text size="sm" numeric>
            {print().width} × {print().height} · SVG
          </Text>
        </div>
        <Button
          variant="ghost"
          padding="custom"
          aria-label="Download print"
          title="Download SVG"
          href={print().src}
          download={print().title + '.svg'}
        >
          <Icon icon={download} size="1.25em" />
        </Button>
        <Button
          variant="ghost"
          padding="custom"
          aria-label="Expand print"
          title="Expand print"
          aria-haspopup="dialog"
          aria-expanded={open() ? 'true' : 'false'}
          aria-controls="print-viewer"
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            show(true);
          }}
        >
          <Icon icon={expand} size="1.25em" />
        </Button>
      </div>
      <ImageViewer
        id="print-viewer"
        title={print().title}
        images={scenes}
        value={index()}
        onValueChange={select}
        open={open()}
        onOpenChange={show}
      />
    </div>
  );
}

export function Introduction() {
  const [dark, setDark] = createSignal(false);

  return (
    <section id="introduction" class={[root, glass]} data-theme={dark() ? 'dark' : 'light'}>
      <div class="intro-title">
        <Heading as="h1" size="xl" spacing="none">
          iu component library
        </Heading>
        <Button
          variant="ghost"
          padding="custom"
          aria-label="Dark theme"
          title="Dark theme"
          aria-pressed={dark() ? 'true' : 'false'}
          onClick={() => setDark((value) => !value)}
        >
          <Icon icon={dark() ? lightMode : darkMode} size="1.375em" />
        </Button>
      </div>
      <Paragraph>Solid 2 components with live examples and copyable code.</Paragraph>
      <div class="demo-actions">
        <Button href="#/getting-started" variant="primary">
          Get started
        </Button>
        <Button href="#/components">Browse components</Button>
      </div>
      <Prints />
    </section>
  );
}
