import { createSignal } from 'solid-js';
import { Breadcrumbs, Button, Stack, StatusDot, Toolbar } from 'iu';

export default function Example() {
  const [details, show] = createSignal(true);
  return (
    <Stack>
      <Toolbar label="Daemon">
        <Breadcrumbs
          label="Daemon location"
          items={details()
            ? [{ label: 'Daemon' }, { label: 'Software update' }]
            : [{ label: 'Daemon' }, { label: 'Overview' }]}
          onBack={details() ? () => show(false) : undefined}
        />
        {details() ? (
          <StatusDot label="Connected" tone="success" showLabel />
        ) : (
          <Button variant="ghost" onClick={() => show(true)}>Updates</Button>
        )}
      </Toolbar>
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
    </Stack>
  );
}
