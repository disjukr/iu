import { NavigationMenu } from 'iu';
export default function Example() {
  const destinations = [
    { href: '#/introduction', label: 'Overview' },
    { href: '#/components', label: 'Components', current: true },
  ];
  return (
    <NavigationMenu
      label="Site"
      items={[
        { label: 'Guides', links: destinations },
        { label: 'Colors', href: '#/colors' },
      ]}
    />
  );
}
