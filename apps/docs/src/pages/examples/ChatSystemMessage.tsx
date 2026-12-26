import { ChatSystemMessage, Stack } from 'iu';
export default function Example() {
  return (
    <Stack>
      <ChatSystemMessage separator>Friday, June 26</ChatSystemMessage>
      <ChatSystemMessage>Rae added 최종찬 to the conversation.</ChatSystemMessage>
      <ChatSystemMessage separator>New messages</ChatSystemMessage>
    </Stack>
  );
}
