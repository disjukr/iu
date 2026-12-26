import { createSignal } from 'solid-js';
import { Highlight, Button, Paragraph, Stack, Text } from 'iu';
export default function Example() {
  const [index, setIndex] = createSignal(0);
  return (
    <Stack gap="1em">
      <Stack direction="row" align="center" justify="space-between">
        <Text size="sm" muted numeric role="status">
          {index() + 1} of 3
        </Text>
        <Button padding="fit" onClick={() => setIndex((i) => (i + 1) % 3)}>
          Next match
        </Button>
      </Stack>
      <div>
        <Paragraph lang="ko">
          낮에 내린 <Highlight current={index() === 0}>비</Highlight>가 그쳤다. 지붕 끝에서 떨어지는{' '}
          <Highlight current={index() === 1}>비</Highlight>와 먼 골목의{' '}
          <Highlight current={index() === 2}>비</Highlight>를 따로 녹음했다.
        </Paragraph>
      </div>
    </Stack>
  );
}
