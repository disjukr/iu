import { RichTextEditor } from 'iu';
export default function Example() {
  let input: HTMLTextAreaElement;
  const adapter = {
    mount(node: HTMLElement) {
      input = document.createElement('textarea');
      input.setAttribute('aria-label', 'Draft text');
      input.value = 'Select me';
      node.append(input);
      return () => input.remove();
    },
    command() {
      input.setRangeText(
        '**' + input.value.slice(input.selectionStart, input.selectionEnd) + '**',
        input.selectionStart,
        input.selectionEnd,
        'select',
      );
    },
    focus() {
      input.focus();
    },
  };
  return <RichTextEditor label="Draft" actions={[{ label: 'Bold', command: 'bold' }]} adapter={adapter} />;
}
