import { createSignal } from 'solid-js';
import { Image, Skeleton, Stack, ToggleButton } from 'iu';
export default function Example() {
  const [failed, setFailed] = createSignal(false);
  const art =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="#ffe8a1"/><circle cx="220" cy="70" r="28" fill="#ff922b"/><path d="M0 110 Q80 20 160 110 T320 100 V180 H0Z" fill="#1971c2"/></svg>',
    );
  return (
    <Stack align="start">
      <Image
        src={failed() ? 'data:,' : art}
        alt="Blue hills under a golden sky"
        width={240}
        height={135}
        style={{ height: 'auto' }}
        placeholder={<Skeleton height="100%" />}
        fallback="Preview unavailable"
      />
      <ToggleButton pressed={failed()} onPressedChange={setFailed}>
        Simulate error
      </ToggleButton>
    </Stack>
  );
}
