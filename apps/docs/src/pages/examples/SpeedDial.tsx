import note from '@iconify-icons/material-symbols/note-add-outline';
import folder from '@iconify-icons/material-symbols/create-new-folder-outline';
import list from '@iconify-icons/material-symbols/checklist';
import { createSignal } from 'solid-js';
import { Icon, SpeedDial, Stack, Text } from 'iu';
export default function Example() {
  const [created, add] = createSignal('');
  return (
    <div
      style={{
        contain: 'layout',
        'min-block-size': '15em',
        'padding-inline-end': '5em',
        display: 'grid',
        'align-content': 'start',
      }}
    >
      <Stack gap="1em">
        <strong>My workspace</strong>
        <Text>Research</Text>
        <Text>Field notes</Text>
        <Text>Print checklist</Text>
        <output>{created()}</output>
      </Stack>
      <SpeedDial
        label="Actions"
        actions={[
          { label: 'Note', icon: <Icon icon={note} size="1.25em" />, onSelect: () => add('New note') },
          { label: 'Folder', icon: <Icon icon={folder} size="1.25em" />, onSelect: () => add('New folder') },
          {
            label: 'Checklist',
            icon: <Icon icon={list} size="1.25em" />,
            onSelect: () => add('New checklist'),
          },
        ]}
      />
    </div>
  );
}
