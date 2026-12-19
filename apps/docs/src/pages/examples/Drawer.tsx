import { Checkbox, Drawer } from 'iu';
export default function Example() {
  return (
    <Drawer title="Filters" trigger="Show filters" edge="bottom">
      <Checkbox label="Unread only" />
    </Drawer>
  );
}
