import { createSignal, onSettled } from 'solid-js';
import { Button, FloatingPanel, Stack, Text } from 'iu';
export default function Example() {
  const [on, setOn] = createSignal(false);
  let trigger: HTMLButtonElement;
  return (
    <Stack align="start">
      <Button
        ref={(node) => {
          trigger = node;
        }}
        onClick={() => setOn(true)}
      >
        Open inspector
      </Button>
      {on() && (
        <FloatingPanel
          title="Inspector"
          defaultValue={{ x: 48, y: 80, width: 292, height: 210 }}
          onClose={() => {
            setOn(false);
            onSettled(() => trigger.focus());
          }}
        >
          <Stack>
            <strong>Evening market.wav</strong>
            <Stack direction="row" justify="space-between">
              <Text size="sm">Duration</Text>
              <span>03:42</span>
            </Stack>
            <Stack direction="row" justify="space-between">
              <Text size="sm">Sample rate</Text>
              <span>48 kHz</span>
            </Stack>
          </Stack>
        </FloatingPanel>
      )}
    </Stack>
  );
}
