import { Heading, Paragraph } from 'iu';
export default function Example() {
  return (
    <article lang="ko" style={{ 'max-inline-size': '32em' }}>
      <Heading as="h3" size="lg">
        마지막 열차가 떠난 뒤에도 남아 있는 소리
      </Heading>
      <Paragraph>승강장에 녹음기를 두고 10분을 더 기다렸다. 먼 곳에서 철로가 가늘게 울렸다.</Paragraph>
      <Heading as="h4" size="sm">
        서울역, 밤 11시 52분
      </Heading>
      <Paragraph>안내 방송이 끝나자 빗소리가 들렸다.</Paragraph>
    </article>
  );
}
