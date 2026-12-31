import { createSignal } from 'solid-js';
import forward from '@iconify-icons/material-symbols/arrow-forward';
import archive from '@iconify-icons/material-symbols/archive-outline';
import {
  Button,
  Card,
  Code,
  CodeBlock,
  Grid,
  Heading,
  Icon,
  Paragraph,
  Radio,
  RadioGroup,
  Stack,
  Text,
} from 'iu';
import { Preview } from './Preview';
import { scenes } from './examples/scenes';

export function CardPage() {
  const [archived, setArchived] = createSignal(0);

  return (
    <section id="card">
      <Preview name="Card" description="Group related content or make the entire card a link.">
        <div
          style={{
            background: 'url("' + scenes[4].src + '") center / cover',
            display: 'grid',
            'align-items': 'end',
            'min-height': '17em',
            padding: '1em',
            'border-radius': '.875em',
          }}
        >
          <Card as="a" variant="glass" href="#/typography">
            <Stack direction="row" justify="space-between" align="center" gap="1em">
              <Stack gap=".125em">
                <Heading as="h2" size="sm" spacing="none">
                  Typography guide
                </Heading>
                <Text size="sm">Text sizes, weights and line spacing</Text>
              </Stack>
              <Icon icon={forward} size="1.375em" />
            </Stack>
          </Card>
        </div>
      </Preview>
      <Heading as="h2">Muted</Heading>
      <Grid minWidth="13em">
        <Card variant="glass">Current projects</Card>
        <Card variant="muted">Archived projects</Card>
      </Grid>
      <Paragraph>
        Use <Code>muted</Code> for secondary content. It reduces background saturation and removes the shadow
        while keeping the content readable and interactive.
      </Paragraph>
      <Heading as="h2">Multiple actions</Heading>
      <Card as="article" aria-labelledby="recordings-title">
        <Stack gap="1em">
          <Stack gap=".25em">
            <strong id="recordings-title">Field recordings</strong>
            <Text as="p" role="status">
              {archived()} archived
            </Text>
          </Stack>
          <Stack direction="row" align="center" wrap>
            <Button onClick={() => setArchived((count) => count + 1)}>
              <Icon icon={archive} size="1.125em" />
              Archive an item
            </Button>
            <Button variant="ghost" disabled={!archived()} onClick={() => setArchived((count) => count - 1)}>
              Undo
            </Button>
          </Stack>
        </Stack>
      </Card>
      <Heading as="h2">Selection</Heading>
      <RadioGroup legend="Delivery options" name="delivery">
        <Grid minWidth="13em">
          <Card as="label">
            <Stack direction="row" align="center" gap=".75em">
              <Radio padding="fit" value="standard" aria-label="Standard delivery" checked />
              <Stack gap=".125em">
                <strong>Standard delivery</strong>
                <Text size="sm">3–5 days · Free</Text>
              </Stack>
            </Stack>
          </Card>
          <Card as="label">
            <Stack direction="row" align="center" gap=".75em">
              <Radio padding="fit" value="express" aria-label="Express delivery" />
              <Stack gap=".125em">
                <strong>Express delivery</strong>
                <Text size="sm">Tomorrow · $8</Text>
              </Stack>
            </Stack>
          </Card>
        </Grid>
      </RadioGroup>

      <Heading as="h2">Usage</Heading>
      <CodeBlock
        class="example-source"
        aria-label="Card example"
        copyable
        wrap
        code={`import { Card, Radio, RadioGroup } from 'iu';

<Card as="article">Project overview</Card>
<Card as="a" variant="glass" href="/projects">View projects</Card>
<Card variant="muted">Archived projects</Card>
<Card as="button" onClick={archive}>Archive</Card>
<RadioGroup legend="Delivery options" name="delivery">
  <Card as="label">
    <Radio padding="fit" value="express" /> Express delivery
  </Card>
</RadioGroup>`}
      />
      <Paragraph>
        <Code>as</Code> defaults to <Code>div</Code> and also supports <Code>article</Code>,{' '}
        <Code>section</Code>, <Code>a</Code>, <Code>button</Code>, and <Code>label</Code>. Native attributes
        are forwarded to the rendered element. Button cards default to <Code>type="button"</Code>.
      </Paragraph>
      <Paragraph>
        Use the card itself for a single action. When a card contains several controls, use a container card
        and place the controls inside it.
      </Paragraph>
    </section>
  );
}
