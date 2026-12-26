import { Checkbox, Fieldset } from 'iu';
export default function Example() {
  return (
    <Fieldset legend="Send order updates by">
      <Checkbox name="channel" label="Email" value="email" checked />
      <Checkbox name="channel" label="Text message" value="sms" />
      <Checkbox name="channel" label="Push notification" value="push" />
    </Fieldset>
  );
}
