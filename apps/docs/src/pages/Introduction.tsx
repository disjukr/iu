import { Button, Heading, Paragraph, glass } from 'iu';

export function Introduction() {
  return <section id="introduction" class={glass}>
    <Heading as="h1" size="xl">iu component library</Heading>
    <Paragraph>Try components in light and dark themes, check keyboard controls, and copy the code.</Paragraph>
    <div class="demo-actions">
      <Button href="#/getting-started" variant="primary">Get started</Button>
      <Button href="#/components">Browse components</Button>
    </div>
  </section>;
}
