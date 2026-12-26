import { Link, OverflowList } from 'iu';
export default function Example() {
  const names = [
    'Typography',
    'Colors',
    'Accessibility',
    'Buttons',
    'Cards',
    'Forms',
    'Icons',
    'Lists',
    'Tables',
    'Menus',
    'Layout',
    'Navigation',
  ];
  const routes = [
    'typography',
    'colors',
    'components/focus-trap',
    'components/button',
    'components/card',
    'components/form',
    'api',
    'components/list',
    'components/table',
    'components/menu-button',
    'components/grid',
    'components/navigation-menu',
  ];
  return (
    <OverflowList
      max={6}
      items={names.map((name, i) => (
        <Link href={'#/' + routes[i]}>{name}</Link>
      ))}
    />
  );
}
