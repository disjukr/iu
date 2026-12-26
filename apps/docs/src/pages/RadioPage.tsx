import { Preview } from './Preview';
import { createSignal } from 'solid-js';
import { Button, Code, CodeBlock, Heading, Paragraph, Radio, RadioGroup, Text } from 'iu';

export function RadioPage() {
  const [applied, setApplied] = createSignal('');
  return <section id="radio">
    <Heading as="h1" size="xl">Radio</Heading>
    <Paragraph>Choose one option from a named group.</Paragraph>
    <Preview title="Shipping">
      <form onSubmit={event => {
        event.preventDefault();
        setApplied(String(new FormData(event.currentTarget).get('delivery')));
      }} onInput={() => setApplied('')}>
        <RadioGroup legend="Delivery method" name="delivery">
          <Radio value="Standard" checked label={<>Standard <Text class="hint" muted size="sm">3–5 business days · Free</Text></>} />
          <Radio value="Express" label={<>Express <Text class="hint" muted size="sm">Next business day · $12</Text></>} />
        </RadioGroup>
        <div class="demo-actions">
          <Button type="submit" variant="primary">Continue</Button>
          <output>{applied() && applied() + ' delivery selected'}</output>
        </div>
      </form>
    </Preview>
    <Heading as="h2">Padding</Heading>
    <RadioGroup legend="Compare radio padding">
      <div class="component-grid">
        <Radio padding="fit" value="fit" checked label="Fit" />
        <Radio padding="normal" value="normal" label="Normal" />
        <Radio padding="custom" value="custom" style={{ padding: '0.375em' }} label="Custom" />
      </div>
    </RadioGroup>

    <Heading as="h2">Usage</Heading>
    <CodeBlock code={`import { Radio, RadioGroup } from 'iu';

<RadioGroup legend="Delivery options" name="delivery">
  <Radio value="standard" checked label="Standard" />
  <Radio value="express" label="Express" />
</RadioGroup>`} />
    <Paragraph>RadioGroup supplies a shared name to its radios. Set <Code>name</Code> to choose the key used in form submission. Use the arrow keys to move between options.</Paragraph>
  </section>;
}
