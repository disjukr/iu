import { Meter } from 'iu';
export default function Example() {
  return <Meter label="Disk usage" value={68} low={20} high={85} />;
}
