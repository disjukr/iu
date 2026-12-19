import { ToggleGroup } from 'iu';
export default function Example() {
  const options = [
    { value: 'design', label: 'Design' },
    { value: 'research', label: 'Research' },
    { value: 'support', label: 'Support' },
    { value: 'legal', label: 'Legal', disabled: true },
  ];
  return <ToggleGroup label="Formatting" multiple options={options} />;
}
