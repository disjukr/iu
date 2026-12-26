import { Cascader } from 'iu';
export default function Example() {
  const folders = [
    {
      value: 'work',
      label: 'Work',
      children: [
        {
          value: 'reports',
          label: 'Reports',
          children: [
            { value: 'quarter', label: 'Quarterly' },
            { value: 'year', label: 'Annual' },
          ],
        },
        { value: 'meetings', label: 'Meetings' },
      ],
    },
    { value: 'home', label: 'Home' },
  ];
  return <Cascader label="Folder" items={folders} />;
}
