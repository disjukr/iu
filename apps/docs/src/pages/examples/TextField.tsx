import { Stack, TextField } from 'iu';
export default function Example() {
  return (
    <Stack gap="1em">
      <TextField label="Full name" defaultValue="Mina Park" autocomplete="name" required />
      <TextField label="Email" type="email" defaultValue="mina@example.com" autocomplete="email" />
      <TextField label="Member ID" readonly value="IU-24017" />
    </Stack>
  );
}
