import { createSignal } from 'solid-js';
import { ChatMessage } from 'iu';
import { scenes } from './scenes';

export default function Example() {
  const [feedback, rate] = createSignal<boolean>();
  return (
    <ChatMessage
      author="Mina Park"
      avatar={scenes[1].src}
      timestamp="2026-06-26T09:41Z"
      text="The new cover is ready. I left **12 mm** above the title for trimming."
      markdown
      copyable
      onFeedback={rate}
      attachments={[{ name: 'Cover proof.pdf' }]}
      status={feedback() == null ? undefined : feedback() ? 'Helpful' : 'Needs revision'}
    />
  );
}
