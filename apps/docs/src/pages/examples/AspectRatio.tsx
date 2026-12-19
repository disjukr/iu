import { AspectRatio } from 'iu';
export default function Example() {
  const art =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#ffe8a1"/><circle cx="220" cy="70" r="28" fill="#ff922b"/><path d="M0 110 Q80 20 160 110 T320 100 V180 H0Z" fill="#1971c2"/></svg>',
    );
  return (
    <AspectRatio ratio={16 / 9}>
      <img
        src={art}
        alt="Blue and gold landscape"
        style={{ width: '100%', height: '100%', 'object-fit': 'cover' }}
      />
    </AspectRatio>
  );
}
