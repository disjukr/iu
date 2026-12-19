import { Breadcrumbs } from 'iu';
export default function Example() {
  const destinations = [
    { href: '#/introduction', label: 'Overview' },
    { href: '#/components', label: 'Components', current: true },
  ];
  return <Breadcrumbs items={destinations} />;
}
