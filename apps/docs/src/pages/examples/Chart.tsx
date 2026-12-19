import { Chart } from 'iu';
export default function Example() {
  return (
    <Chart
      label="Monthly change"
      data={[
        { label: 'Apr', value: 12 },
        { label: 'May', value: -4 },
        { label: 'Jun', value: 8 },
      ]}
    />
  );
}
