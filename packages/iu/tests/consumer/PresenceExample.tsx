import { createSignal } from 'solid-js';
import { createPresence } from 'iu';

export function PresenceExample() {
  const [item, select] = createSignal<string | null>();
  const [exits, count] = createSignal(0);
  const presence = createPresence(item, {
    onExitComplete: () => count((n) => n + 1),
  });
  return (
    <section id="presence" data-state={presence.state()} data-exits={exits()}>
      <button onClick={() => select('Draft')}>Show draft</button>
      <button onClick={() => select(null)}>Hide draft</button>
      <button onClick={() => select(undefined)}>Clear draft</button>
      {presence.mounted() && (
        <div
          ref={presence.ref}
          inert={!presence.open()}
          style={{
            opacity: presence.open() ? 1 : 0,
            transition: 'opacity 1s',
          }}
        >
          {presence.value()}
        </div>
      )}
    </section>
  );
}
