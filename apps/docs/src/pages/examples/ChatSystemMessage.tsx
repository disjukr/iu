import { ChatSystemMessage, Stack } from 'iu';
export default function Example() {
  return (
    <Stack gap=".875em">
      <ChatSystemMessage separator>Friday, June 26</ChatSystemMessage>
      <ChatSystemMessage>Rae added Mina to the conversation.</ChatSystemMessage>
      <ChatSystemMessage separator>New messages</ChatSystemMessage>
    </Stack>
  );
}
