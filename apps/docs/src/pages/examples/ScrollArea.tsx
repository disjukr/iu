import { List, ScrollArea } from 'iu';
export default function Example() {
  return (
    <ScrollArea label="Chapters" height="6em">
      <List ordered items={Array.from({ length: 15 }, (_, i) => 'Chapter ' + (i + 1))} />
    </ScrollArea>
  );
}
