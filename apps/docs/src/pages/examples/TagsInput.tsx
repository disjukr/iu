import { TagsInput } from 'iu';
export default function Example() {
  return (
    <TagsInput label="Topics" name="topic" defaultValue={['Design', 'News']} placeholder="Add a topic" />
  );
}
