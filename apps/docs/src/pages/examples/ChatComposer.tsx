import { createSignal } from 'solid-js';
import { ChatComposer, Stack } from 'iu';
export default function Example() {
  const suggestions = [
    { value: 'mina', label: 'Mina' },
    { value: 'max', label: 'Max' },
    { trigger: '/', value: 'help', label: 'Help' },
  ];
  const [text, setText] = createSignal('');
  return (
    <Stack>
      <ChatComposer
        attachments
        suggestions={suggestions}
        onSend={(message) => {
          setText(message);
        }}
      />
      <output>{text()}</output>
    </Stack>
  );
}
