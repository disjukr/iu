import { Listbox } from 'iu';
export default function Example() {
  return (
    <Listbox
      label="Teams with access"
      multiple
      defaultValue={['research']}
      options={[
        { value: 'design', label: 'Design' },
        { value: 'research', label: 'Research' },
        { value: 'support', label: 'Support' },
        { value: 'legal', label: 'Legal', disabled: true },
      ]}
    />
  );
}
