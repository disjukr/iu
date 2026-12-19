import { ChatMessage } from 'iu';
export default function Example() {
  return (
    <ChatMessage
      author="Mina Park"
      timestamp="2026-03-04T10:00Z"
      text="**Draft** ready for review."
      markdown
      copyable
      status="Delivered"
    />
  );
}
