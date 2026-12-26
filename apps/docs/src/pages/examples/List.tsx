import { Icon, Link, List, Stack } from 'iu';
import forward from '@iconify-icons/material-symbols/arrow-forward';
export default function Example() {
  return (
    <Stack gap="1em">
      <div lang="ko">
        <List
          ordered
          items={[
            '녹음 파일의 이름과 녹음 장소를 확인합니다.',
            '인터뷰에 참여한 사람에게 공유 범위와 공개 날짜를 확인받습니다.',
            '최종 파일을 보관합니다.',
          ]}
        />
      </div>
      <List
        navigation
        items={[
          <Link href="#/components/file-upload">
            Upload files <Icon icon={forward} />
          </Link>,
          <Link href="#/components/data-list">
            Order details <Icon icon={forward} />
          </Link>,
        ]}
      />
    </Stack>
  );
}
