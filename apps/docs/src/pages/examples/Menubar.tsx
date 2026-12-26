import { createSignal } from 'solid-js';
import { Menubar, Stack } from 'iu';
export default function Example() {
  const [text, type] = createSignal('A field guide');
  const [bold, emphasize] = createSignal(false);
  const [size, zoom] = createSignal(1);
  return (
    <Stack align="start">
      <Menubar
        label="Document"
        menus={[
          {
            label: 'File',
            actions: [
              { label: 'New', onSelect: () => type('Untitled') },
              { label: 'Duplicate', onSelect: () => type(text() + ' copy') },
            ],
          },
          {
            label: 'Edit',
            actions: [
              { label: 'Bold', shortcut: 'Control+B', onSelect: () => emphasize(!bold()) },
              { label: 'Uppercase', onSelect: () => type(text().toUpperCase()) },
            ],
          },
          {
            label: 'View',
            actions: [
              { label: 'Zoom in', onSelect: () => zoom(Math.min(2, size() + 0.25)) },
              { label: 'Reset zoom', onSelect: () => zoom(1) },
            ],
          },
        ]}
      />
      <p style={{ 'font-size': size() + 'em', 'font-weight': bold() ? 700 : 400 }}>{text()}</p>
    </Stack>
  );
}
