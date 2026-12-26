import { NavigationMenu } from 'iu';
export default function Example() {
  return (
    <NavigationMenu
      label="Library"
      items={[
        { href: '#/introduction', label: 'Overview', current: true },
        {
          label: 'Guides',
          links: [
            { href: '#/getting-started', label: 'Getting started' },
            { href: '#/typography', label: 'Typography' },
            { href: '#/colors', label: 'Colors' },
          ],
        },
        {
          label: 'Library',
          links: [
            { href: '#/components/button', label: 'Button' },
            { href: '#/components/checkbox', label: 'Checkbox' },
            { href: '#/components/switch', label: 'Switch' },
            { href: '#/components', label: 'All components' },
          ],
        },
      ]}
    />
  );
}
