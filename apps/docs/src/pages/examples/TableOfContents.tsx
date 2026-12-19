import { Stack, TableOfContents } from 'iu';
export default function Example() {
  return (
    <Stack>
      <TableOfContents target="#outline-demo" />
      <div id="outline-demo">
        <h2>Setup</h2>
        <h3>Install</h3>
        <h2>Usage</h2>
      </div>
    </Stack>
  );
}
