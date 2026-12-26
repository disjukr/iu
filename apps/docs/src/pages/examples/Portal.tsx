import { createSignal } from 'solid-js';
import { Button, Portal, Stack, glass } from 'iu';
export default function Example() {
  const [on, show] = createSignal(false);
  return (
    <div style={{ overflow: 'hidden' }}>
      <Button aria-expanded={on() ? 'true' : 'false'} onClick={() => show(!on())}>
        Toggle portal
      </Button>
      {on() && (
        <Portal>
          <div
            class={glass}
            style={{
              position: 'fixed',
              'inset-inline-end': '1em',
              bottom: '1em',
              padding: '1em',
              'max-width': 'calc(100vw - 2em)',
              'z-index': 100,
            }}
          >
            <Stack direction="row" align="center" wrap>
              <span role="status">Rendered outside the article</span>
              <Button variant="ghost" onClick={() => show(false)}>
                Dismiss
              </Button>
            </Stack>
          </div>
        </Portal>
      )}
    </div>
  );
}
