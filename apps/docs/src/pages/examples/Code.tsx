import { Code, Paragraph } from 'iu';
export default function Example() {
  return (
    <div lang="ko">
      <Paragraph>
        저장소에서 <Code>pnpm build</Code>를 실행합니다.
      </Paragraph>
      <Paragraph>
        공유할 파일은 <Code>packages/iu/dist/styles.css</Code>와{' '}
        <Code>packages/iu/dist/index.browser.js</Code>입니다.
      </Paragraph>
    </div>
  );
}
