import { ColorField, parseColor } from 'iu';
export default function Example() {
  return <ColorField channels defaultValue={parseColor('#087f5bbf')} label="Overlay color" />;
}
