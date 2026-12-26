import file from '@iconify-icons/material-symbols/description-outline';
import { createSignal } from 'solid-js';
import { ContextMenu, Icon, Text } from 'iu';
export default function Example() {
  const [starred, star] = createSignal(false);
  const [removed, remove] = createSignal(false);
  return (
    <ContextMenu
      label="File"
      actions={[
        { label: starred() ? 'Remove from favorites' : 'Add to favorites', onSelect: () => star(!starred()) },
        { label: 'Download', disabled: true, onSelect() {} },
        {
          label: removed() ? 'Restore' : 'Move to trash',
          danger: !removed(),
          onSelect: () => remove(!removed()),
        },
      ]}
    >
      <Icon icon={file} size="1.375em" />
      <Text>Report.txt</Text>
      <Text size="sm">{removed() ? 'Trash' : starred() ? 'Favorite' : '2 KB'}</Text>
    </ContextMenu>
  );
}
