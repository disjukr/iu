import { ImageViewer } from 'iu';
export default function Example() {
  const art =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="#ffe8a1"/><circle cx="220" cy="70" r="28" fill="#ff922b"/><path d="M0 110 Q80 20 160 110 T320 100 V180 H0Z" fill="#1971c2"/></svg>',
    );
  const art2 = art.replace('ffe8a1', 'd0bfff');
  return (
    <ImageViewer
      trigger="Open gallery"
      title="Gallery"
      images={[
        { src: art, alt: 'Landscape', width: 320, height: 180 },
        { src: art2, alt: 'Evening', width: 320, height: 180 },
      ]}
    />
  );
}
