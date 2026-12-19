import { BottomNavigation } from 'iu';
export default function Example() {
  const destinations = [
    { href: '#/introduction', label: 'Overview' },
    { href: '#/components', label: 'Components', current: true },
  ];
  return <BottomNavigation items={destinations} />;
}
