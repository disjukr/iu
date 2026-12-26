import { Stack, Tour, Button } from 'iu';
import { createSignal } from 'solid-js';
export default function Example() {
  const [activity, show] = createSignal(false);
  return (
    <Stack align="start">
      <Stack direction="row" align="center" wrap gap=".875em">
        <strong id="tour-start">Field notes</strong>
        <Button
          id="tour-end"
          variant="ghost"
          aria-pressed={activity() ? 'true' : 'false'}
          onClick={() => show(!activity())}
        >
          Activity
        </Button>
      </Stack>
      {activity() && <p>Mina added a new recording.</p>}
      <Tour
        steps={[
          { target: '#tour-start', title: 'Workspace', content: 'The current project appears here.' },
          {
            target: '#tour-end',
            title: 'Activity',
            content: 'Open Activity to see who changed the project.',
          },
        ]}
      />
    </Stack>
  );
}
