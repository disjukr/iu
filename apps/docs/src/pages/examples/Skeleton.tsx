import { Skeleton, Stack } from 'iu';
export default function Example() {
  return (
    <Stack aria-busy="true">
      <Skeleton width="45%" />
      <Skeleton />
      <Skeleton width="80%" />
    </Stack>
  );
}
