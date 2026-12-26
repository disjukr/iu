import { Breadcrumbs } from 'iu';
export default function Example() {
  return (
    <Breadcrumbs
      items={[
        { href: '#/introduction', label: 'Home' },
        { href: '#/getting-started', label: 'Library' },
        { href: '#/components', label: 'Components' },
        { href: '#/components/form', label: 'Form' },
        { href: '#/components/input', label: 'Input' },
        { href: '#/components/masked-field', label: 'Masked field' },
      ]}
    />
  );
}
