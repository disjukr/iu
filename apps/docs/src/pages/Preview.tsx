import darkMode from '@iconify-icons/material-symbols/dark-mode';
import lightMode from '@iconify-icons/material-symbols/light-mode';
import direction from '@iconify-icons/material-symbols/format-textdirection-r-to-l';
import density from '@iconify-icons/material-symbols/density-small';
import { createSignal } from 'solid-js';
import { Button, Heading, Icon, Paragraph, glass, root, type JSX } from 'iu';

// Keep the chosen density while browsing examples.
const [compact, setCompact] = createSignal(false);

type PreviewProps = {
  name: string;
  description: string;
  title?: string;
  children: JSX.Element;
};

export function Preview(props: PreviewProps) {
  const [dark, setDark] = createSignal(false);
  const [rtl, setRtl] = createSignal(false);
  return (
    <div class="preview">
      <div class="preview-heading">
        <Heading as="h1" size="xl" spacing="none">
          {props.name.split(/(?=[A-Z][a-z])/).map((part, i) => (
            <>
              {i > 0 && <wbr />}
              {part}
            </>
          ))}
        </Heading>
        <div class="preview-controls" role="group" aria-label="Example settings">
          {!['AspectRatio', 'Link', 'Text'].includes(props.name) && (
            <Button
              variant="ghost"
              padding="fit"
              aria-label="Compact spacing"
              title="Compact spacing"
              aria-pressed={compact() ? 'true' : 'false'}
              onClick={() => setCompact((value) => !value)}
            >
              <Icon icon={density} size="1.25em" />
            </Button>
          )}
          <Button
            variant="ghost"
            padding="fit"
            aria-label="Dark theme"
            title="Dark theme"
            aria-pressed={dark() ? 'true' : 'false'}
            onClick={() => setDark((value) => !value)}
          >
            <Icon icon={dark() ? lightMode : darkMode} size="1.25em" />
          </Button>
          <Button
            variant="ghost"
            padding="fit"
            aria-label="RTL"
            title="Right to left"
            aria-pressed={rtl() ? 'true' : 'false'}
            onClick={() => setRtl((value) => !value)}
          >
            <Icon icon={direction} size="1.25em" />
          </Button>
        </div>
      </div>
      <Paragraph>{props.description}</Paragraph>
      <div
        class={[root, glass, 'demo']}
        dir={rtl() ? 'rtl' : 'ltr'}
        data-theme={dark() ? 'dark' : 'light'}
        data-density={compact() ? 'compact' : undefined}
      >
        {props.title && (
          <Heading as="h2" size="xs" class="example-title">
            {props.title}
          </Heading>
        )}
        <div class="example" dir={rtl() ? 'rtl' : 'ltr'}>
          {props.children}
        </div>
      </div>
    </div>
  );
}
