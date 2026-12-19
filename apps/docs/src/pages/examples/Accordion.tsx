import { Accordion } from 'iu';
export default function Example() {
  const sections = [
    { value: 'profile', label: 'Profile', content: 'Update your display name.' },
    { value: 'security', label: 'Security', content: 'Manage your sign-in methods.' },
  ];
  return <Accordion items={sections} multiple defaultValue={['profile']} />;
}
