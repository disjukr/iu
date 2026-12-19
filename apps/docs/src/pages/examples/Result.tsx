import { Link, Result } from 'iu';
export default function Example() {
  return (
    <Result status="success" title="Import complete" actions={<Link href="#/components">Continue</Link>}>
      24 rows imported.
    </Result>
  );
}
