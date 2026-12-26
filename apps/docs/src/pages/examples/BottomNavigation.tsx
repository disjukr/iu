import home from '@iconify-icons/material-symbols/home-outline';
import search from '@iconify-icons/material-symbols/search';
import bookmark from '@iconify-icons/material-symbols/bookmark-outline';
import settings from '@iconify-icons/material-symbols/settings-outline';
import { createSignal } from 'solid-js';
import { BottomNavigation, Icon, Stack, Text, type Destination } from 'iu';
export default function Example() {
  const [current, select] = createSignal(0);
  const titles = ['최근 문서', '문서 검색', '저장한 문서', '알림 설정'];
  const items: Destination[] = ['홈', '검색', '저장', '설정'].map((label, index) => ({
    label,
    href: '#/components/' + ['list', 'search-field', 'toggle-button', 'switch'][index],
    icon: <Icon size="1.625em" icon={[home, search, bookmark, settings][index]} />,
    get current() {
      return index === current();
    },
    onClick(e) {
      e.preventDefault();
      select(index);
    },
  }));
  return (
    <div lang="ko">
      <Stack gap="1em">
        <Text role="status">{titles[current()]}</Text>
        <BottomNavigation label="주요 메뉴" items={items} />
      </Stack>
    </div>
  );
}
