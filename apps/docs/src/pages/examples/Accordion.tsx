import { Accordion, Switch, Input } from 'iu';
export default function Example() {
  const sections = [
    { value: 'profile', label: 'Profile', content: <Input label="Display name" value="최종찬" /> },
    { value: 'security', label: 'Security', content: <Switch label="Email me about new sign-ins" checked /> },
    {
      value: 'billing',
      label: 'Billing',
      content: 'Your next payment of $12 is due June 1. Receipts go to jongchan@example.com.',
    },
  ];
  return <Accordion heading="h2" items={sections} multiple defaultValue={['profile']} />;
}
