import { Editable } from 'iu';
export default function Example() {
  return (
    <Editable
      label="Rename"
      defaultValue="New project"
      validate={(name) => (name.trim() ? undefined : 'Enter a project name.')}
    />
  );
}
