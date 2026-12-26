import { TreeSelect } from 'iu';
export default function Example() {
  const folders = [
    {
      value: 'work',
      label: 'Work',
      children: [
        { value: 'reports', label: 'Reports' },
        { value: 'work-docs', label: 'Documents' },
      ],
    },
    {
      value: 'home',
      label: 'Home',
      children: [
        { value: 'home-docs', label: 'Documents' },
        { value: 'books', label: 'Books' },
      ],
    },
  ];
  return (
    <TreeSelect
      label="Sync folders"
      placeholder="Choose folders"
      items={folders}
      defaultValue={['work-docs']}
      multiple
      checkable
    />
  );
}
