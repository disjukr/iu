import undo from '@iconify-icons/material-symbols/undo';
import redo from '@iconify-icons/material-symbols/redo';
import { createSignal } from 'solid-js';
import { Button, ButtonGroup, Code, CodeBlock, Heading, Icon, Paragraph } from 'iu';
import { Preview } from './Preview';

export function ButtonGroupPage() {
  const history = ['May', 'May report', 'May sales report'];
  const [step, setStep] = createSignal(1);
  return <section id="button-group">
          <Heading as="h1" size="xl">ButtonGroup</Heading>
          <Paragraph>Join related actions into a shared visual boundary, horizontally or vertically.</Paragraph>
          <Preview title="Document history">
            <div class="demo-actions">
              <ButtonGroup aria-label="History">
                <Button disabled={step() === 0} onClick={() => setStep(step() - 1)}><Icon icon={undo} />Undo</Button>
                <Button disabled={step() === history.length - 1} onClick={() => setStep(step() + 1)}><Icon icon={redo} />Redo</Button>
              </ButtonGroup>
              <output>{history[step()]}</output>
            </div>
          </Preview>
          <Heading as="h2">Vertical actions</Heading>
          <ButtonGroup orientation="vertical" aria-label="File actions">
            <Button href={'data:text/plain,' + encodeURIComponent(history[step()])} download="title.txt">Download text</Button>
            <Button href={'data:application/json,' + encodeURIComponent(JSON.stringify({ title: history[step()] }))} download="title.json">Download JSON</Button>
          </ButtonGroup>
          <Heading as="h2">Usage</Heading>
          <CodeBlock code={`import { Button, ButtonGroup } from 'iu';

<ButtonGroup aria-label="History">
  <Button>Undo</Button>
  <Button>Redo</Button>
</ButtonGroup>

<ButtonGroup orientation="vertical" aria-label="File actions">
  <Button>Save</Button>
  <Button>Save as</Button>
</ButtonGroup>`} />
          <Heading as="h2">Props</Heading>
          <Paragraph><Code>orientation</Code> is <Code>horizontal</Code> by default. Horizontal groups follow <Code>dir</Code> for RTL layouts. Place Buttons directly inside the group and set variant, padding, color, and disabled on each button.</Paragraph>
          <Heading as="h2">Accessibility and behavior</Heading>
          <Paragraph>Give the group an accessible name with <Code>aria-label</Code> or <Code>aria-labelledby</Code>. Buttons keep their native Tab, Enter, and Space behavior; the group has no selection state or arrow-key navigation.</Paragraph>
        </section>;
}
