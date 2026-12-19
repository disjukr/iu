import { Mentions } from 'iu';
export default function Example() {
  const suggestions = [
    { value: 'mina', label: 'Mina' },
    { value: 'max', label: 'Max' },
    { trigger: '/', value: 'help', label: 'Help' },
  ];
  return <Mentions label="Type @ or /" suggestions={suggestions} />;
}
