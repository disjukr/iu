import { Code, CodeBlock, Heading, Paragraph } from 'iu';

const setup = `import { Button, root, unroot } from 'iu';
import 'iu/styles.css';

<section class={root}>
  <p>Hello, iu.</p>
  <Button variant="primary">Continue</Button>
  <div class={unroot}>
    <p>Browser defaults.</p>
    <div class={root}>iu styles resume here.</div>
  </div>
</section>`;

export function GettingStarted() {
  return <section id="getting-started">
          <Heading as="h1" size="xl">Getting started</Heading>
          <Paragraph>Install the package archive supplied with your release.</Paragraph>
          <CodeBlock language="shellscript" code="pnpm add /path/to/iu-0.0.0.tgz" />
          <Paragraph>iu requires <Code>solid-js</Code> and <Code>@solidjs/web</Code> 2.x. Set TypeScript’s <Code>jsxImportSource</Code> to <Code>@solidjs/web</Code>.</Paragraph>
          <Paragraph>Import <Code>iu/styles.css</Code> once in your application entry point, then apply <Code>root</Code> to the area that uses iu. Your app supplies the <a href="#/typography">fonts</a>.</Paragraph>
          <CodeBlock code={setup} />
          <Paragraph><Code>root</Code> sets tokens, typography, and a subtree reset. <Code>unroot</Code> clears those defaults; a nested <Code>root</Code> resumes them. Requires CSS <Code>@scope</Code> support.</Paragraph>
          <Heading as="h2">Compact spacing</Heading>
          <Paragraph>Compact spacing is the default. Set <Code>data-density="normal"</Code> on the root or a region for larger controls. Use <Code>data-density="compact"</Code> to switch back inside it.</Paragraph>
          <Paragraph>Buttons, inputs, bars and single-line rows share one height. Normal is 40px and compact is 28px. On touch screens they grow to 44px and 40px. Use <Code>min-block-size: var(--iu-row-height)</Code> to match them in your own layout.</Paragraph>
          <Paragraph>Try the Compact spacing control above the <a href="#/components/menubar">menu bar</a>, <a href="#/components/tree-view">tree view</a> or <a href="#/components/data-grid">data grid</a>. The setting follows you between examples.</Paragraph>
        </section>;
}
