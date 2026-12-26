import folder from '@iconify-icons/material-symbols/folder-outline';
import file from '@iconify-icons/material-symbols/description-outline';
import { Icon, TreeView } from 'iu';
export default function Example() {
  const folders = [
    {
      value: 'work',
      label: 'Work',
      icon: <Icon icon={folder} />,
      children: [
        {
          value: 'reports',
          label: 'Reports',
          icon: <Icon icon={folder} />,
          children: [
            {
              value: '2026',
              label: '2026',
              icon: <Icon icon={folder} />,
              children: [
                { value: 'spring', label: 'Spring.pdf', icon: <Icon icon={file} /> },
                { value: 'fall', label: 'Fall.pdf', icon: <Icon icon={file} /> },
              ],
            },
          ],
        },
        { value: 'meetings', label: 'Meetings', icon: <Icon icon={folder} /> },
      ],
    },
    { value: 'home', label: 'Home', icon: <Icon icon={folder} /> },
  ];
  return <TreeView label="Folders" items={folders} defaultExpanded={['work']} />;
}
