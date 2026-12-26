import darkMode from '@iconify-icons/material-symbols/dark-mode';
import lightMode from '@iconify-icons/material-symbols/light-mode';
import direction from '@iconify-icons/material-symbols/format-textdirection-r-to-l';
import { createSignal } from 'solid-js';
import { Button, Heading, Icon, glass, root, type JSX } from 'iu';

/** Keep documentation controls out of the example's reading direction. */
export function Preview(props: { children: JSX.Element; title?: string }) {
  const [dark, setDark] = createSignal(false);
  const [rtl, setRtl] = createSignal(false);
  return (
    <div class={[root, glass, 'demo', 'preview']} data-theme={dark() ? 'dark' : 'light'}>
      <div class="demo-header">
        <Heading as="h2" size="xs">{props.title ?? 'Preview'}</Heading>
        <div class="preview-controls">
          <Button variant="ghost" padding="fit" aria-label="Dark theme" title="Dark theme"
            aria-pressed={dark() ? 'true' : 'false'} onClick={() => setDark(value => !value)}>
            <Icon icon={dark() ? lightMode : darkMode} size="1.25em" />
          </Button>
          <Button variant="ghost" padding="fit" aria-label="RTL" title="Right to left"
            aria-pressed={rtl() ? 'true' : 'false'} onClick={() => setRtl(value => !value)}>
            <Icon icon={direction} size="1.25em" />
          </Button>
        </div>
      </div>
      <div class="example" dir={rtl() ? 'rtl' : 'ltr'}>{props.children}</div>
    </div>
  );
}
