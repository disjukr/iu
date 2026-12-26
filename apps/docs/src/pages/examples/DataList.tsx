import { DataList, CopyButton, Stack } from 'iu';
export default function Example() {
  const order = 'KR-0803-1927';
  return (
    <DataList
      items={[
        {
          label: 'Order number',
          value: (
            <Stack direction="row" align="center" wrap gap=".375em">
              <bdi>{order}</bdi>
              <CopyButton aria-label="Copy order number" text={order} />
            </Stack>
          ),
        },
        { label: 'Ship to', value: <span lang="ko">서울특별시 종로구 세종대로 175</span> },
        { label: 'Payment', value: <bdi>Visa •••• 6042</bdi> },
        { label: 'Tracking', value: 'Awaiting pickup' },
      ]}
    />
  );
}
