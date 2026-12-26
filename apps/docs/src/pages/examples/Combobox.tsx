import { Combobox } from 'iu';
export default function Example() {
  const teams = [
    { value: 'design', label: 'Design' },
    { value: 'research', label: 'Research' },
    { value: 'support', label: 'Support' },
    { value: 'kr', label: '한국어 지원' },
    { value: 'legal', label: 'Legal', disabled: true },
  ];
  return <Combobox label="Invite teams" options={teams} multiple placeholder="Find a team" />;
}
