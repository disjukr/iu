import { ChatSystemMessage, Stack } from 'iu';
export default function Example() {
  return (
    <Stack>
      <ChatSystemMessage separator>Today</ChatSystemMessage>
      <ChatSystemMessage>Mina joined the conversation.</ChatSystemMessage>
    </Stack>
  );
}
