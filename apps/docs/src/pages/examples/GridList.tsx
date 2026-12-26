import file from '@iconify-icons/material-symbols/description-outline';
import image from '@iconify-icons/material-symbols/image-outline';
import table from '@iconify-icons/material-symbols/table-chart-outline';
import { GridList, Icon } from 'iu';
export default function Example() {
  const files = [
    'Brief.pdf',
    'Cover.jpg',
    'Budget.csv',
    'Notes.txt',
    'Plan.pdf',
    'Map.jpg',
    'Team.csv',
    'Draft.txt',
  ];
  return (
    <GridList
      label="Attach files"
      multiple
      columns={3}
      defaultValue={['Cover.jpg', 'Plan.pdf']}
      options={files.map((name) => ({
        label: name,
        value: name,
        icon: <Icon icon={name.endsWith('.jpg') ? image : name.endsWith('.csv') ? table : file} size="2em" />,
      }))}
    />
  );
}
