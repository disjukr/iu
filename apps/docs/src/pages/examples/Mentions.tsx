import { Mentions } from 'iu';
export default function Example() {
  const suggestions = [
    { value: 'mina', label: 'Mina Park' },
    { value: 'max', label: 'Max Lee' },
    { value: 'max.design', label: 'Max Lee' },
    { value: 'seoyeon', label: '김서연' },
    { trigger: '/', value: 'help', label: 'Help' },
  ];
  return (
    <Mentions
      label="Comment"
      rows={3}
      autoResize
      placeholder="Type @ to mention someone or / for commands"
      suggestions={suggestions}
    />
  );
}
