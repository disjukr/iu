import { createSignal } from 'solid-js';
import { Avatar, Skeleton, Stack, Text, ToggleButton } from 'iu';

export default function Example() {
  const [loading, setLoading] = createSignal(true);
  const members = [
    { name: 'Mina Park', role: 'Owner' },
    { name: 'Rae Lee', role: 'Editor' },
    { name: 'Alex Kim', role: 'Viewer' },
  ];
  return (
    <Stack>
      <div>
        <ToggleButton pressed={loading()} onPressedChange={setLoading}>
          Loading
        </ToggleButton>
      </div>
      <Stack role="list" aria-label="Members" aria-busy={loading() ? 'true' : 'false'}>
        {members.map(({ name, role }) => (
          <Stack role="listitem" direction="row" align="center">
            <span aria-hidden="true">
              {loading() ? <Skeleton width="2.5em" height="2.5em" radius="50%" /> : <Avatar name={name} />}
            </span>
            <span style={{ flex: 1 }}>
              {loading() ? <Skeleton width={name.length + 'ch'} /> : <strong>{name}</strong>}
            </span>
            {loading() ? <Skeleton width={role.length + 'ch'} /> : <Text size="sm">{role}</Text>}
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
