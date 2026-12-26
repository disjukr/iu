import { createSignal } from 'solid-js';
import { SpeedDial } from 'iu';
export default function Example() {
  const [text, setText] = createSignal('');
  const actions = ['Open', 'Rename', 'Archive'].map((label) => ({ label, onSelect: () => setText(label) }));
  return (
    <div
      style={{
        contain: 'layout',
        'min-block-size': '4.75em',
        'padding-inline-end': '9em',
        display: 'grid',
        'align-items': 'center',
      }}
    >
      <SpeedDial label="Actions" actions={actions} />
      <output>{text()}</output>
    </div>
  );
}
