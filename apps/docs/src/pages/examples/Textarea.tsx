import { createSignal } from 'solid-js';
import { Textarea, Text } from 'iu';
export default function Example() {
  const [note, write] = createSignal('');
  const limit = 280;
  return (
    <>
      <Textarea
        label="Delivery instructions"
        rows={3}
        autoResize
        maxlength={limit}
        placeholder="Gate code, floor or drop-off location"
        value={note()}
        onValueChange={write}
      />
      <Text as="p" size="sm" style={{ 'text-align': 'end', 'min-block-size': '1.5em' }}>
        {note().length >= 240 && limit - note().length + ' characters left'}
      </Text>
    </>
  );
}
