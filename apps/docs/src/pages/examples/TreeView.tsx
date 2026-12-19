import { TreeView } from 'iu';
export default function Example() {
  const tree = [
    {
      value: 'work',
      label: 'Work',
      children: [
        { value: 'reports', label: 'Reports' },
        { value: 'meetings', label: 'Meetings' },
      ],
    },
    { value: 'home', label: 'Home' },
  ];
  return <TreeView label="Folders" items={tree} defaultExpanded={['work']} />;
}
