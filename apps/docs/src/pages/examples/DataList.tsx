import { Badge, DataList } from 'iu';
export default function Example() {
  return (
    <DataList
      items={[
        { label: 'Owner', value: 'Mina' },
        { label: 'Status', value: <Badge>Active</Badge> },
      ]}
    />
  );
}
