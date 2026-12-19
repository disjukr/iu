import { FileUpload } from 'iu';
export default function Example() {
  return <FileUpload label="Attach text files" accept=".txt" maxSize={4096} maxFiles={3} multiple />;
}
