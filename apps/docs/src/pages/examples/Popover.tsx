import { Link, Popover } from 'iu';
export default function Example() {
  return (
    <Popover label="Keyboard help" trigger="Shortcuts">
      <Link href="#/components/keyboard-key">View key examples</Link>
    </Popover>
  );
}
