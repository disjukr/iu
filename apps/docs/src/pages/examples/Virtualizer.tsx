import { Virtualizer } from 'iu';
export default function Example() {
  return (
    <Virtualizer label="Activity" count={10000} height={200}>
      {(i) => <div>Event {i + 1}</div>}
    </Virtualizer>
  );
}
