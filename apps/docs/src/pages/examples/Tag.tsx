import { createSignal } from 'solid-js';
import { Tag } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  return <Tag label="Design" selected={on()} onSelectedChange={setOn} />;
}
