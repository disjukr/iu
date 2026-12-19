import { Stack, Tour } from 'iu';
export default function Example() {
  return (
    <Stack>
      <strong id="tour-start">Workspace</strong>
      <span id="tour-end">Activity</span>
      <Tour
        steps={[
          { target: '#tour-start', title: 'Start', content: 'Choose a workspace.' },
          { target: '#tour-end', title: 'Activity', content: 'Check recent changes.' },
        ]}
      />
    </Stack>
  );
}
