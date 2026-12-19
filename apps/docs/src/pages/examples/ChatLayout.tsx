import { createSignal } from 'solid-js';
import { ChatComposer, ChatLayout, ChatMessage } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  return (
    <ChatLayout
      height="22em"
      composer={
        <ChatComposer
          onSend={(message) => {
            setText(message);
          }}
        />
      }
    >
      <ChatMessage author="Mina" text="How can I help?" />
      {text() && <ChatMessage author="You" text={text()} />}
    </ChatLayout>
  );
}
