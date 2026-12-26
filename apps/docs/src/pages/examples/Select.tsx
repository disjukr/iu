import { Select, Stack } from 'iu';
export default function Example() {
  const projects = [
    { value: 'design', label: 'Design' },
    { value: 'research', label: 'Research' },
    { value: 'accessibility', label: 'Accessibility review for mobile checkout' },
    { value: 'archive', label: 'Archive', disabled: true },
  ];
  return (
    <Stack gap="1em">
      <Select label="Project" options={projects} placeholder="Choose a project" />
      <Select
        label="Reviewers"
        native
        multiple
        defaultValue={['mina']}
        options={[
          { value: 'mina', label: 'Mina Park' },
          { value: 'ben', label: 'Ben Lee' },
          { value: 'sara', label: 'Sara Kim' },
        ]}
      />
    </Stack>
  );
}
