import { Carousel, Image } from 'iu';
import { scenes } from './scenes';

export default function Example() {
  return (
    <Carousel
      label="Print collection"
      slides={scenes.slice(0, 3).map((image) => (
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          radius=".75em"
          draggable="false"
        />
      ))}
    />
  );
}
