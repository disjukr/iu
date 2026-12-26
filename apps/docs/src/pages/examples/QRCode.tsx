import { Link, QRCode, CopyButton, Stack, Text } from 'iu';
export default function Example() {
  const href = 'https://github.com/disjukr/iu';
  return (
    <Stack align="center" gap=".75em">
      <QRCode label="Scan to open the iu repository" value={href} size={185} />
      <Stack direction="row" align="center" gap=".5em" wrap justify="center">
        <Text size="sm">
          <Link href={href} style={{ display: 'inline-block', 'padding-block': '.5em' }}>
            github.com/disjukr/iu
          </Link>
        </Text>
        <CopyButton text={href} padding="fit" variant="ghost" aria-label="Copy repository link" />
      </Stack>
    </Stack>
  );
}
