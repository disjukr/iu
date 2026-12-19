import { Link, Sidebar } from 'iu';
export default function Example() {
  return (
    <Sidebar label="Project">
      <Link href="#/introduction">Overview</Link>
      <Link href="#/api">API</Link>
    </Sidebar>
  );
}
