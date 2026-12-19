import { PowerSearch } from 'iu';
export default function Example() {
  return (
    <PowerSearch
      fields={[
        { label: 'Status', value: 'status', operators: ['is', 'is not'], suggestions: ['Open', 'Closed'] },
      ]}
      defaultValue={[{ field: 'status', operator: 'is', value: 'Open' }]}
    />
  );
}
