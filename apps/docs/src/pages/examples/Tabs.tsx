import { Tabs } from 'iu';
export default function Example() {
  const sections = [
    { value: 'profile', label: 'Profile', content: 'Update your display name.' },
    { value: 'security', label: 'Security', content: 'Manage your sign-in methods.' },
  ];
  return <Tabs label="Settings" items={sections} />;
}
