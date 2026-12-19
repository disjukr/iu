import { Select, Stack } from 'iu';
export default function Example() {
  const options = [
    { value: 'design', label: 'Design' },
    { value: 'research', label: 'Research' },
    { value: 'support', label: 'Support' },
    { value: 'legal', label: 'Legal', disabled: true },
  ];
  return (
    <Stack>
      <Select label="Project" options={options} />
      <Select label="Native choices" options={options} native multiple />
    </Stack>
  );
}
