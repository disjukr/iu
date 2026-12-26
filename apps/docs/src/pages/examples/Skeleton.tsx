import { createSignal } from 'solid-js';
import { Avatar, Skeleton, Stack, Text, ToggleButton } from 'iu';

export default function Example() {
  const [loading, setLoading] = createSignal(true);
  const members = [
    { name: '최종찬', role: '09:42' },
    { name: 'Rae Lee', role: '09:15' },
    { name: 'Alex Kim', role: '08:38' },
    { name: 'Jun Seo', role: '08:10' },
    { name: 'Noah Chen', role: '07:52' },
  ];
  return (
    <Stack>
      <Stack direction="row" justify="space-between" align="center" wrap>
        <strong>Recent activity</strong>
        <ToggleButton pressed={loading()} onPressedChange={setLoading}>
          Loading
        </ToggleButton>
      </Stack>
      <Stack role="list" aria-label="Members" aria-busy={loading() ? 'true' : 'false'}>
        {members.map(({ name, role }) => (
          <Stack role="listitem" direction="row" align="center">
            <span aria-hidden="true">
              {loading() ? <Skeleton width="var(--iu-row-height)" height="var(--iu-row-height)" radius="50%" /> : <Avatar name={name} />}
            </span>
            <span style={{ flex: 1 }}>
              {loading() ? (
                <Skeleton width={name.length * 1.08 + 'ch'} height=".875em" />
              ) : (
                <strong>{name}</strong>
              )}
            </span>
            {loading() ? <Skeleton width="4.75ch" height=".75em" /> : <Text size="sm">{role}</Text>}
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
