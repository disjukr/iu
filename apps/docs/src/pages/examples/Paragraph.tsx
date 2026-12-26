import { Link, Paragraph } from 'iu';
export default function Example() {
  return (
    <article>
      <Paragraph lang="ko">
        비가 그치자 시장 입구에 모여 있던 사람들이 하나둘 골목으로 들어섰다. 가게마다 천막에 고인 물을 털어
        냈다.
      </Paragraph>
      <Paragraph>
        We walked the same 2.4 km route on three mornings. Listen to the first minute of each track in the{' '}
        <Link href="#/components/list">recording index</Link>.
      </Paragraph>
    </article>
  );
}
