import { createSignal, For } from 'solid-js';
import { ChatComposer, ChatLayout, ChatMessage, ChatSystemMessage } from 'iu';
import { scenes } from './scenes';

const history = [
  ['Mina Park', 'The print shop can fit us in on Friday.'],
  ['Rae Lee', 'I can send the cover before lunch.'],
  ['Mina Park', 'Can you leave room for the title above the bridge?'],
  ['Rae Lee', 'I’ll move the train down a little.'],
];
const recent = [
  ['Mina Park', 'Which print should we use for the cover?'],
  ['Rae Lee', 'Last train. The evening sky leaves space for the title.'],
  ['Rae Lee', 'I’ll send a proof after lunch.'],
];

export default function Example() {
  const [earlier, show] = createSignal(false);
  const [sent, append] = createSignal<string[]>([]);
  return (
    <ChatLayout
      label="Cover proofs"
      height="27em"
      onLoadHistory={
        !earlier()
          ? () => {
              show(true);
            }
          : undefined
      }
      composer={
        <ChatComposer
          placeholder="Reply to the team"
          onSend={(text) => {
            append((list) => [...list, text]);
          }}
        />
      }
    >
      {earlier() && (
        <>
          <ChatSystemMessage separator>Yesterday</ChatSystemMessage>
          {history.map(([author, text]) => (
            <ChatMessage author={author} text={text} />
          ))}
        </>
      )}
      <ChatSystemMessage separator>Today</ChatSystemMessage>
      {recent.map(([author, text], i) => (
        <ChatMessage
          author={author}
          text={text}
          avatar={i === 0 ? scenes[0].src : undefined}
          continued={recent[i - 1]?.[0] === author}
          timestamp={i === 2 ? undefined : `2026-06-26T09:${40 + i}Z`}
        />
      ))}
      <For each={sent()}>{(text, i) => <ChatMessage author="You" continued={i() > 0} text={text} />}</For>
    </ChatLayout>
  );
}
