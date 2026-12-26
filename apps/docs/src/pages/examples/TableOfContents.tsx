import { Heading, Stack, TableOfContents, Text, focusRing } from 'iu';
export default function Example() {
  return (
    <Stack gap="1em">
      <TableOfContents target="#outline-demo" offset={4} />
      <article
        id="outline-demo"
        aria-label="Order policies"
        tabindex={0}
        class={focusRing}
        style={{ 'max-block-size': '10em', overflow: 'auto', 'padding-inline': '.625em' }}
      >
        <section style={{ 'min-block-size': '9em' }}>
          <Heading as="h2" size="sm">
            Delivery
          </Heading>
          <Text>Orders leave the studio on Tuesdays and Thursdays.</Text>
        </section>
        <section style={{ 'min-block-size': '9em' }}>
          <Heading as="h3" size="sm">
            International orders
          </Heading>
          <Text>Allow up to two weeks after dispatch.</Text>
        </section>
        <section style={{ 'min-block-size': '10em' }}>
          <Heading as="h2" size="sm">
            Returns
          </Heading>
          <Text>Return unworn items within 30 days of delivery.</Text>
        </section>
      </article>
    </Stack>
  );
}
