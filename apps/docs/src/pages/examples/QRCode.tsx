import { Link, QRCode, Stack } from 'iu';
export default function Example() {
  return (
    <Stack>
      <QRCode label="Example website" value="https://example.org" />
      <Link href="https://example.org">Example website</Link>
    </Stack>
  );
}
