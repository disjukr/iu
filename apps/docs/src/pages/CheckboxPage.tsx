import { Preview } from './Preview';
import { createSignal } from 'solid-js';
import { Button, Checkbox, Code, CodeBlock, Heading, Paragraph } from 'iu';

export function CheckboxPage() {
  const [saved, setSaved] = createSignal('');
  const [email, setEmail] = createSignal(true);
  const [sms, setSms] = createSignal(false);

  return <section id="checkbox">
    <Preview name="Checkbox" description="Choose one or more options before saving." title="Notification channels">
      <form onSubmit={event => {
        event.preventDefault();
        const channels = new FormData(event.currentTarget).getAll('channel');
        setSaved(channels.length ? 'Saved for ' + channels.join(' and ') : 'Notifications off');
      }} onInput={() => setSaved('')}>
        <fieldset class="options" aria-label="Notification channels">
          <Checkbox label="All available channels" checked={email() && sms()} indeterminate={email() !== sms()} onChange={event => {
            setEmail(event.currentTarget.checked);
            setSms(event.currentTarget.checked);
          }} />
          <div class="options" style={{ 'padding-inline-start': '1.75em' }}>
            <Checkbox name="channel" value="email" label="Email" checked={email()} onChange={event => setEmail(event.currentTarget.checked)} />
            <Checkbox name="channel" value="SMS" label="SMS" checked={sms()} onChange={event => setSms(event.currentTarget.checked)} />
            <Checkbox label="Push notifications" disabled />
          </div>
        </fieldset>
        <div class="demo-actions">
          <Button variant="primary" type="submit">Save preferences</Button>
          <output>{saved()}</output>
        </div>
      </form>
    </Preview>
    <Heading as="h2">Padding</Heading>
    <Paragraph>Use <Code>fit</Code> for compact layouts, <Code>normal</Code> for the default, or <Code>custom</Code> to set your own padding.</Paragraph>
    <div class="component-grid">
      <Checkbox padding="fit" label="Fit" checked />
      <Checkbox padding="normal" label="Normal" checked />
      <Checkbox padding="custom" style={{ padding: '0.375em' }} label="Custom" checked />
    </div>

    <Heading as="h2">Wrapping labels</Heading>
    <div style={{ 'max-inline-size': '17em' }} lang="ko">
      <Checkbox label="참여 중인 프로젝트에 새 댓글이 달리면 이메일로 알림 받기" />
    </div>
    <Heading as="h2">Usage</Heading>
    <CodeBlock class="example-source" aria-label="Checkbox example" copyable wrap code={`import { Checkbox } from 'iu';

<Checkbox name="updates" label="Email updates" />
<Checkbox name="selection" aria-label="Select row" />`} />
    <Paragraph>Omit <Code>label</Code> to render just the input. Associate an external label or provide <Code>aria-label</Code> to name it. <Code>indeterminate</Code> controls the mixed state, and <Code>checked</Code> determines whether the value is included in form submission.</Paragraph>
  </section>;
}
