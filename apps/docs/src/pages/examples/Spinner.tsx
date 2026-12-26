import { Spinner, Stack } from 'iu';
export default function Example() {
  return (
    <Stack direction="row" align="center" justify="center">
      <Spinner label="Fetching changes" delay={180} />
      <span aria-hidden="true">Fetching changes…</span>
    </Stack>
  );
}
