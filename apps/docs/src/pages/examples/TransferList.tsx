import { TransferList } from 'iu';
export default function Example() {
  return (
    <TransferList
      filterable
      defaultValue={['research']}
      options={[
        { value: 'design', label: 'Design' },
        { value: 'research', label: 'Research' },
        { value: 'support', label: 'Support' },
        { value: 'legal', label: 'Legal', disabled: true },
        { value: 'finance', label: 'Finance' },
        { value: 'operations', label: 'Operations' },
      ]}
    />
  );
}
