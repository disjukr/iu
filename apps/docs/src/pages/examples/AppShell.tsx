import { AppShell, Link } from 'iu';
export default function Example() {
  return (
    <AppShell header={<strong>Workspace</strong>} navigation={<Link href="#/components">Library</Link>}>
      Project settings
    </AppShell>
  );
}
