import { type JSX, root } from 'iu';

const examples = import.meta.glob<{ default: () => JSX.Element }>('./examples/*.tsx', { eager: true });
export function AllExamples() {
  return (
    <div class={root}>
      {Object.keys(examples)
        .sort()
        .map((file) => {
          const Demo = examples[file].default;
          return (
            <section data-example={file.slice('./examples/'.length, -4)}>
              <Demo />
            </section>
          );
        })}
    </div>
  );
}
