import edit from '@iconify-icons/material-symbols/edit-outline';
import duplicate from '@iconify-icons/material-symbols/content-copy';
import archive from '@iconify-icons/material-symbols/archive-outline';
import { createSignal, onSettled } from 'solid-js';
import { Icon, MenuButton, Stack, TextField } from 'iu';
export default function Example() {
  const [name, rename] = createSignal('Workshop notes');
  const [editing, change] = createSignal(false);
  const [archived, store] = createSignal(false);
  return (
    <Stack direction="row" align="center" justify="space-between" wrap>
      {editing() ? (
        <TextField
          aria-label="File name"
          value={name()}
          onValueChange={rename}
          ref={(node) =>
            onSettled(() => {
              node.focus();
              node.select();
            })
          }
          onKeyDown={(e) => {
            if (!e.isComposing && e.key === 'Enter') change(false);
          }}
          onBlur={() => change(false)}
        />
      ) : (
        <span>{name()}</span>
      )}
      {archived() && <output>Archived</output>}
      <MenuButton
        label="Actions"
        actions={[
          { label: 'Rename', icon: <Icon icon={edit} />, shortcut: 'F2', onSelect: () => change(true) },
          { label: 'Duplicate', icon: <Icon icon={duplicate} />, onSelect: () => rename(name() + ' copy') },
          {
            label: archived() ? 'Restore' : 'Archive',
            icon: <Icon icon={archive} />,
            onSelect: () => store(!archived()),
          },
        ]}
      />
    </Stack>
  );
}
