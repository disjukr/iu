import edit from '@iconify-icons/material-symbols/edit-outline';
import file from '@iconify-icons/material-symbols/draft-outline';
import notes from '@iconify-icons/material-symbols/notes';
import copy from '@iconify-icons/material-symbols/content-copy';
import { createSignal } from 'solid-js';
import { CommandPalette, Icon, Stack, TextField } from 'iu';
export default function Example() {
  const [name, rename] = createSignal('Field notes');
  const [editing, editName] = createSignal(false);
  return (
    <Stack direction="row" align="center" justify="space-between" wrap>
      {editing() ? (
        <TextField
          label="Document name"
          value={name()}
          onValueChange={rename}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.isComposing) editName(false);
          }}
        />
      ) : (
        <span>{name()}</span>
      )}
      <CommandPalette
        label="Find command"
        actions={[
          { label: 'New document', icon: <Icon icon={file} />, onSelect: () => rename('Untitled') },
          { label: 'Rename', shortcut: 'F2', icon: <Icon icon={edit} />, onSelect: () => editName(true) },
          { label: 'Duplicate', icon: <Icon icon={copy} />, onSelect: () => rename(name() + ' copy') },
          { label: '회의록', icon: <Icon icon={notes} />, onSelect: () => rename('회의록') },
        ]}
      />
    </Stack>
  );
}
