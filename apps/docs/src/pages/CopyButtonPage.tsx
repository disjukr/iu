import { Preview } from './Preview';
import { createSignal } from 'solid-js';
import { CodeBlock, CopyButton, Heading, Input, Paragraph, root } from 'iu';

export function CopyButtonPage() {
  const [text, setText] = createSignal('pnpm install');
  const [failed, setFailed] = createSignal(false);
  let source!: HTMLInputElement;
  return <section id="copy-button">
    <Heading as="h1" size="xl">CopyButton</Heading>
    <Paragraph>Copy text to the clipboard with a button. Material Symbols icons and a live status announcement provide feedback for success, progress, and failure.</Paragraph>
    <Preview title="Install command">
      <div class="demo-actions" style={{ 'align-items': 'end' }}>
        <Input ref={source} label="Text to copy" value={text()} onInput={event => { setText(event.currentTarget.value); setFailed(false); }} />
        <CopyButton text={text} aria-label="Copy current text" tooltip="Copy the current text"
          onCopy={() => setFailed(false)} onCopyError={() => { setFailed(true); source.select(); }} />
      </div>
      {failed() && <p role="alert">Copy failed. Copy the selected text with your keyboard or try again.</p>}
    </Preview>
    <Heading as="h3" size="sm">Alongside source code</Heading>
    <div class={`${root} code-action-row`}>
      <CodeBlock code={text()} language="shellscript" />
      <CopyButton text={text} padding="normal" style={{ 'min-inline-size': '7em' }}>{state => state === 'copied' ? 'Copied' : 'Copy'}</CopyButton>
    </div>
    <Heading as="h2">Usage</Heading>
    <CodeBlock code={`import { CopyButton } from 'iu';

<CopyButton text="pnpm install">Copy</CopyButton>
<CopyButton text={() => source()} padding="fit">Copy source</CopyButton>
<CopyButton text={() => source()} aria-label="Copy source" />
<CopyButton text={async () => await loadSource()}>
  {state => state === 'copied' ? 'Copied' : 'Copy'}
</CopyButton>`} />
    <Heading as="h2">Props</Heading>
    <dl class="specs">
      <div><dt>text</dt><dd>A string or a function returning a string or Promise of a string. Functions run only on activation, never during rendering or hydration. Empty strings are supported. Resolver errors use the same failure feedback as clipboard errors.</dd></div>
      <div><dt>tooltip / tooltipPlacement</dt><dd>Built-in Tooltip shows the action and current feedback. Customize the idle text, or use false to disable it. Placement defaults to top.</dd></div>
      <div><dt>resetAfter</dt><dd>Feedback duration in milliseconds, 2000 by default. Zero keeps feedback until the next copy or a change to the text prop or resolver identity.</dd></div>
      <div><dt>messages</dt><dd>Override the copying, copied, and error live announcements. These do not change the visible label.</dd></div>
      <div><dt>children</dt><dd>The visible label in every state. Optionally use a render function receiving idle, copying, copied, or error. Omit children for an icon-only button and provide aria-label.</dd></div>
      <div><dt>onCopy / onCopyError</dt><dd>Called after a successful write with the copied string, or after a failed write with the error. onCopy is a success callback rather than the native copy event.</dd></div>
      <div><dt>Button props</dt><dd>variant, color, padding, disabled, native attributes, events, class, style, and ref work like Button. onClick runs before copying and can cancel it with preventDefault().</dd></div>
    </dl>
    <Heading as="h2">Accessibility and behavior</Heading>
    <Paragraph>Tab focuses the button; Enter and Space copy the text. The default type is button. Progress uses aria-busy and aria-disabled to prevent duplicate writes while retaining focus. Feedback is announced through a visually hidden status region; decorative icons are hidden from assistive technology.</Paragraph>
    <Paragraph>Clipboard writing requires a secure context such as HTTPS or localhost and browser permission. The component writes only after activation, does not read the clipboard, and reports resolver errors and unavailable or rejected writes through error feedback and onCopyError. Async resolution stays pending until the source is ready; it may be subject to the browser’s clipboard permission rules. Activate it again to retry.</Paragraph>
  </section>;
}
