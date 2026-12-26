import { DataList } from 'iu';
export default function Example() {
  return (
    <DataList
      items={[
        { label: 'Owner', value: 'Mina' },
        { label: 'Status', value: 'Active' },
      ]}
    />
  );
}
