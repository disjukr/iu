import { createSignal } from 'solid-js';
import { FileUpload } from 'iu';
export default function Example() {
  const [files, attach] = createSignal<readonly File[]>([]);
  return (
    <FileUpload
      label="Attach text files"
      accept=".txt"
      multiple
      maxSize={4096}
      maxFiles={3}
      value={files()}
      onValueChange={attach}
    />
  );
}
