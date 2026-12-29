import inbox from '@iconify-icons/material-symbols/inbox-outline';
import settings from '@iconify-icons/material-symbols/settings-outline';
import { createEffect, createSignal } from 'solid-js';
import { AppShell, Button, Icon, Link, Sidebar, Stack, Switch, Text } from 'iu';
export default function Example() {
  const [panel, go] = createSignal('inbox');
  const [live, toggle] = createSignal(true);
  const [shell, ref] = createSignal<HTMLDivElement>();
  const [narrow, setNarrow] = createSignal(false);
  createEffect(shell, (node) => {
    if (!node) return;
    const phone = matchMedia('(max-width: 680px)');
    const resize = () => setNarrow(phone.matches);
    resize();
    phone.addEventListener('change', resize);
    return () => phone.removeEventListener('change', resize);
  });

  let back!: HTMLButtonElement;
  let inboxLink!: HTMLAnchorElement;
  let settingsLink!: HTMLAnchorElement;
  function reveal(target: HTMLElement) {
    const node = shell();
    if (!node || !narrow()) return;
    target.focus({ preventScroll: true });
    const sign = getComputedStyle(node).direction === 'rtl' ? -1 : 1;
    node.scrollTo({
      left: target === back ? sign * node.clientWidth : 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <AppShell
      embedded
      ref={ref}
      sidebar={
        <Sidebar label="Workspace" brand="Park Studio">
          <Link
            href="#/components/list"
            ref={inboxLink}
            aria-current={panel() === 'inbox' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('inbox');
              reveal(back);
            }}
          >
            <Icon icon={inbox} />
            Inbox
          </Link>
          <Link
            href="#/components/switch"
            ref={settingsLink}
            aria-current={panel() === 'settings' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('settings');
              reveal(back);
            }}
          >
            <Icon icon={settings} />
            Settings
          </Link>
        </Sidebar>
      }
    >
      {narrow() && (
        <Button ref={back} variant="ghost" onClick={() => reveal(panel() === 'inbox' ? inboxLink : settingsLink)}>
          Back to workspace menu
        </Button>
      )}
      <div style={{ 'min-block-size': '14em', padding: '1em' }}>
        {panel() === 'inbox' ? (
          <Stack gap=".375em">
            <Text size="sm">최종찬 · 9:12</Text>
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
