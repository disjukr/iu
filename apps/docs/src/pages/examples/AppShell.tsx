import inbox from '@iconify-icons/material-symbols/inbox-outline';
import settings from '@iconify-icons/material-symbols/settings-outline';
import { createSignal } from 'solid-js';
import { AppShell, Icon, Link, Stack, Switch, Text } from 'iu';
export default function Example() {
  const [panel, go] = createSignal('inbox');
  const [live, toggle] = createSignal(true);
  return (
    <AppShell embedded
      header={<strong>Park Studio</strong>}
      navigation={
        <nav aria-label="Workspace">
          <Link
            href="#/components/list"
            aria-current={panel() === 'inbox' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('inbox');
            }}
          >
            <Icon icon={inbox} />
            Inbox
          </Link>
          <Link
            href="#/components/switch"
            aria-current={panel() === 'settings' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('settings');
            }}
          >
            <Icon icon={settings} />
            Settings
          </Link>
        </nav>
      }
    >
      <div style={{ 'min-block-size': '7em' }}>
        {panel() === 'inbox' ? (
          <Stack gap=".375em">
            <Text size="sm">Mina Park · 9:12</Text>
            <strong>New proofs for the spring issue</strong>
            <Text>Can we check the cover before Friday?</Text>
          </Stack>
        ) : (
          <Stack>
            <strong>Notifications</strong>
            <Switch checked={live()} onChange={(e) => toggle(e.currentTarget.checked)} label="New messages" />
          </Stack>
        )}
      </div>
    </AppShell>
  );
}
