import bold from '@iconify-icons/material-symbols/format-bold';
import italic from '@iconify-icons/material-symbols/format-italic';
import strike from '@iconify-icons/material-symbols/strikethrough-s';
import { createSignal } from 'solid-js';
import { Markdown, RichTextEditor, Stack } from 'iu';

export default function Example() {
  const [text, update] = createSignal('Field notes from the May workshop');
  const [range, select] = createSignal([0, 11]);
  let input: HTMLTextAreaElement;
  function read() {
    update(input.value);
    select([input.selectionStart, input.selectionEnd]);
  }
  function active(mark: string) {
    const [start, end] = range();
    return text().slice(0, start).endsWith(mark) && text().slice(end).startsWith(mark);
  }
  const adapter = {
    mount(node: HTMLElement) {
      input = document.createElement('textarea');
      input.setAttribute('aria-label', 'Draft text');
      input.value = text();
      input.setSelectionRange(range()[0], range()[1]);
      for (const event of ['input', 'select', 'keyup', 'click']) input.addEventListener(event, read);
      node.append(input);
      return () => input.remove();
    },
    command(mark: string) {
      const [start, end] = range();
      const content = text().slice(start, end);
      const remove = active(mark);
      const offset = remove ? -mark.length : mark.length;
      if (remove) input.setRangeText(content, start + offset, end - offset);
      else input.setRangeText(mark + content + mark, start, end);
      input.setSelectionRange(start + offset, end + offset);
      read();
    },
    focus: () => input.focus(),
  };
  return (
    <Stack>
      <RichTextEditor
        label="Draft"
        adapter={adapter}
        actions={[
          { label: 'Bold', command: '**', icon: bold, active: active('**') },
          { label: 'Italic', command: '_', icon: italic, active: active('_') },
          { label: 'Strikethrough', command: '~~', icon: strike, active: active('~~') },
        ]}
      />
      <Markdown source={text()} />
    </Stack>
  );
}
