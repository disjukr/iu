import { Card, Masonry } from 'iu';
export default function Example() {
  return (
    <Masonry columns={2}>
      <Card>First</Card>
      <Card>
        Second
        <br />
        Two lines
      </Card>
      <Card>Third</Card>
      <Card>Fourth</Card>
    </Masonry>
  );
}
