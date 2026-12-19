import { Markdown } from 'iu';
export default function Example() {
  return (
    <Markdown
      source={
        '**Release notes**\n\n- Added `Grid`\n- Updated [docs](#/introduction)\n\n<script>ignored</script>'
      }
    />
  );
}
