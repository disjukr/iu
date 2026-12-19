import { EmptyState, Link } from 'iu';
export default function Example() {
  return (
    <EmptyState title="No bookmarks" actions={<Link href="#/components">Browse components</Link>}>
      Save a page to find it here.
    </EmptyState>
  );
}
