import { Citation, Paragraph } from 'iu';

export default function Example() {
  return (
    <div>
      <Paragraph>
        The app loads its own fonts.{' '}
        <Citation
          label="Typography"
          href="#/typography"
          preview="Load Inter, Noto Sans KR and Noto Sans at the application entry point."
        />
      </Paragraph>
      <Paragraph>
        Choose a heading level for the document outline and set the size separately.{' '}
        <Citation
          label="Heading"
          href="#/components/heading"
          preview="Use as to set the heading level and size to set the type scale."
        />{' '}
        <Citation
          label="Paragraph"
          href="#/components/paragraph"
          preview="Paragraphs wrap at 70ch and leave space between siblings."
        />
      </Paragraph>
    </div>
  );
}
