import { Preview } from './Preview';
import { createSignal } from 'solid-js';
import { Button, Code, CodeBlock, Heading, Input, Paragraph } from 'iu';

export function InputPage() {
  const [submitted, setSubmitted] = createSignal('');

  return <section id="input">
    <Heading as="h1" size="xl">Input</Heading>
    <Paragraph>Enter text in a native form field. Use <Code>label</Code> to give the field a visible name.</Paragraph>

    <Preview title="Sign in">
      <form onInput={() => setSubmitted('')} onSubmit={event => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('email')));
      }}>
        <div class="demo-actions" style={{ 'align-items': 'end' }}>
          <Input label="Email" type="email" name="email" placeholder="name@example.com" autocomplete="email" required />
          <Button type="submit" variant="primary">Continue</Button>
        </div>
        <output class="hint">{submitted() && `Submitted: ${submitted()}`}</output>
      </form>
    </Preview>
    <Heading as="h2">Field states</Heading>
    <div class="component-grid">
      <Input label="Read only" value="accounts@example.com" readonly />
      <Input label="Disabled" value="archive@example.com" disabled />
      <div>
        <Input label="Invalid email" type="email" value="example" aria-invalid="true" aria-describedby="input-error" />
        <Paragraph size="sm" id="input-error">Include an @ sign and domain.</Paragraph>
      </div>
    </div>
    <Heading as="h2">Padding</Heading>
    <div class="component-grid" style={{ 'align-items': 'start' }}>
      <Input label="Fit" padding="fit" />
      <Input label="Normal" />
      <Input label="Custom" padding="custom" style={{ padding: '0.75em' }} />
    </div>
    <Paragraph>
      Send to <Input aria-label="Recipient" padding="fit" placeholder="Name" size={8} /> today.
    </Paragraph>

    <Heading as="h2">Usage</Heading>
    <CodeBlock code={`import { Input } from 'iu';

<Input label="Email" type="email" name="email" required />
<Input aria-label="Search" type="search" padding="fit" />`} />
    <Paragraph>Input forwards native attributes, events, and refs. Set <Code>aria-invalid</Code> and <Code>aria-describedby</Code> to associate a validation message.</Paragraph>
  </section>;
}
