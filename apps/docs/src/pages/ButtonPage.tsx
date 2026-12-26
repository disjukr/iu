import { Preview } from './Preview';
import close from '@iconify-icons/material-symbols/close';
import { Avatar, Button, Code, CodeBlock, Heading, Icon, Input, Paragraph, colors, glass, root } from 'iu';
import { createSignal, onCleanup } from 'solid-js';

export function ButtonPage() {
  const [count, setCount] = createSignal(0);
  const [name, setName] = createSignal('Mina Park');
  const [original, setOriginal] = createSignal('Mina');
  const [saved, setSaved] = createSignal(false);
  const [saveState, setSaveState] = createSignal<'idle' | 'saving' | 'done'>('idle');
  let timer: ReturnType<typeof setTimeout>;
  function save() {
    setSaveState('saving');
    timer = setTimeout(() => {
      setOriginal(name());
      setSaveState('done');
    }, 1200);
  }
  onCleanup(() => clearTimeout(timer));
  return <section id="button">
          <Preview name="Button" description="Give the main action more emphasis than its alternatives." title="Profile">
            <form onSubmit={event => { event.preventDefault(); save(); }}>
              <div class="profile-name">
                <Avatar decorative name={name()} />
                <Input label="Display name" required value={name()} disabled={saveState() === 'saving'}
                  onInput={event => { setName(event.currentTarget.value); setSaveState('idle'); }} />
              </div>
              <div class="demo-actions">
                <Button variant="primary" type="submit" loading={saveState() === 'saving'}>Save changes</Button>
                <Button variant="ghost" disabled={saveState() === 'saving'}
                  onClick={() => { setName(original()); setSaveState('idle'); }}>Cancel</Button>
                <span class="confirmation" role="status">
                  {saveState() === 'done' && <>Saved
                    <Button variant="ghost" aria-label="Dismiss confirmation" padding="fit" onClick={() => setSaveState('idle')}>
                      <Icon icon={close} />
                    </Button>
                  </>}
                </span>
              </div>
            </form>
          </Preview>
          <Heading as="h2">Variants and padding</Heading>
          <div class={`${root} ${glass} demo`}>
            <div class="demo-actions">
              <Button variant="primary" onClick={() => setCount(value => value + 1)}>Clicks <output aria-live="polite">{count()}</output></Button>
              <Button>Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="warning">Warning</Button>
              <Button variant="danger">Danger</Button>
              <Button disabled>Disabled</Button>
              <Button variant="primary" color={colors.violet[6]}>Custom color</Button>
            </div>
            <div class="demo-actions">
              <Button padding="fit">Fit</Button>
              <Button>Normal</Button>
              <Button padding="custom" style={{ padding: '1em 2em' }}>Custom padding</Button>
            </div>
          </div>
          <Heading as="h3" size="sm">Inline buttons in flowing text</Heading>
          <Paragraph>Use <Code>padding="fit"</Code> to place actions inside a paragraph. The buttons follow the text baseline and keep the surrounding line spacing as the paragraph wraps.</Paragraph>
          <div class={`${root} ${glass} demo`}>
            <Paragraph class="inline-button-paragraph">
              Choose{' '}
              <Button padding="fit" variant="primary" onClick={() => setSaved(true)}>{saved() ? 'Draft saved' : 'Save draft'}</Button>
              {' '}to finish later, or{' '}
              <Button padding="fit" onClick={() => setSaved(false)}>Edit again</Button>
              {' '}to continue writing.
            </Paragraph>
          </div>
          <CodeBlock code={`<p>
  Keep your work with{' '}
  <Button padding="fit" onClick={save}>Save draft</Button>
  {' '}and continue reading the rest of the paragraph.
</p>`} />
          <Heading as="h2">Usage</Heading>
          <CodeBlock class="example-source" aria-label="Button example" copyable wrap code={`import { Button, colors } from 'iu';

<Button variant="primary" loading={saving()} onClick={save}>Save</Button>
<Button padding="fit">Cancel</Button>
<Button variant="danger" disabled>Delete</Button>
<Button color={colors.violet[6]}>Custom color</Button>`} />
          <Heading as="h2">Props</Heading>
          <dl class="specs">
            <div><dt>variant</dt><dd>primary, secondary (default), ghost, warning, danger</dd></div>
            <div><dt>padding</dt><dd>normal (default), fit for inline text, or custom for your own padding and height</dd></div>
            <div><dt>color</dt><dd>Any CSS color to customize the variant’s tint</dd></div>
            <div><dt>loading</dt><dd>Keep the label and width, show a spinner and disable the button until the action finishes.</dd></div>
          </dl>
          <Heading as="h2">Accessibility and behavior</Heading>
          <Paragraph>Native attributes, events, ref, class, and style are forwarded. The default type is <Code>button</Code>; use <Code>type="submit"</Code> for forms. Tab moves focus; Enter and Space activate the button. Disabled buttons skip keyboard focus.</Paragraph>
        </section>;
}
