import { createSignal } from 'solid-js';
import { Button, DockLayout, Textarea, createDockState, updateDock } from 'iu';
import { scenes } from './scenes';

export default function Example() {
  const tabs = [
    { id: 'cover', label: 'Cover' },
    { id: 'inside', label: 'Inside' },
    { id: 'notes', label: 'Notes' },
  ];
  const initial = () =>
    updateDock(createDockState(tabs.map((tab) => tab.id)), {
      type: 'move',
      tab: 'notes',
      edge: 'right',
    });
  const [layout, arrange] = createSignal(initial());
  return (
    <>
      <DockLayout
        label="Prints"
        height="17em"
        minPaneWidth={146}
        tabs={tabs}
        value={layout()}
        onValueChange={arrange}
        empty={<Button onClick={() => arrange(initial())}>Reopen prints</Button>}
      >
        {(id) => {
          const scene = scenes[id === 'cover' ? 0 : 1];
          return id === 'notes' ? (
            <div style={{ padding: '.75em' }}>
              <Textarea label="Print notes" rows={4} defaultValue="Check the crop on the cover." />
            </div>
          ) : (
            <img
              src={scene.src}
              alt={scene.alt}
              style={{ display: 'block', width: '100%', height: '100%', 'object-fit': 'cover' }}
            />
          );
        }}
      </DockLayout>
      <Button variant="ghost" padding="fit" onClick={() => arrange(initial())}>
        Reset layout
      </Button>
    </>
  );
}
