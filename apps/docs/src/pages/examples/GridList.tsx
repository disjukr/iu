import { GridList } from 'iu';
export default function Example() {
  const options = [
    { value: 'design', label: 'Design' },
    { value: 'research', label: 'Research' },
    { value: 'support', label: 'Support' },
    { value: 'legal', label: 'Legal', disabled: true },
  ];
  return <GridList label="Projects" options={options} columns={2} />;
}
