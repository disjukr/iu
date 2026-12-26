'use strict';

const $ = (id) => document.getElementById(id);
const { index, stats, pairs } = JSON.parse($('data').textContent);
const num = (n) => Number(n).toLocaleString('ko-KR');
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const norm = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·_/-]/g, '');
const wrapName = (name) => esc(name).replace(/([a-z])([A-Z])/g, '$1<wbr>$2');
const external = (url) => 'href="' + esc(url) + '" target="_blank" rel="noreferrer"';
const kinds = {
  product: '제품 가이드',
  screen: '제품 화면',
  gallery: '예제 모음',
  design: '디자인 시스템',
  mobile: '모바일',
  library: '라이브러리',
  chat: '대화·AI',
  behavior: '동작과 구현',
  standard: '표준·접근성',
};
const paths = {
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0 M15 15l5 5',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  down: 'M6 9l6 6 6-6',
  out: 'M5 19 19 5 M6.5 5H19v12.5',
  back: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  close: 'M5 5l14 14 M5 19 19 5',
  enlarge: 'M4 10V4h6 M14 4h6v6 M20 14v6h-6 M10 20H4v-6',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
};
const icon = (key) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[key] + '"/></svg>';
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon);
const linked = (url, label) => '<a ' + external(url) + '>' + esc(label) + ' ' + icon('out') + '</a>';
const option = (value, label) => '<option value="' + esc(value) + '">' + esc(label) + '</option>';
const lookup = new Map(index.map((item) => [item.name, item]));
const small = matchMedia('(max-width: 760px)');
const main = $('main'),
  query = $('query'),
  names = $('names'),
  viewer = $('viewer');
let active = lookup.get('Button'),
  view = '',
  photo = 0,
  enlarged = 0,
  gallery = [],
  sort = 'projects',
  preferredSource = '';
const text = {
  Button: '버튼',
  Tooltip: '툴팁 도움말',
  RadioGroup: '라디오',
  CopyButton: '클립보드 복사',
  CommandPalette: '명령어 팔레트',
  Select: '드롭다운 셀렉트',
  ChatComposer: '채팅 입력',
  ChatLayout: '채팅',
  ToggleButton: '토글',
  PowerSearch: '필터 빌더',
  Dialog: '모달',
  AlertDialog: '모달',
  Popover: '팝오버 팝업',
  PinInput: 'OTP PIN',
  Input: '인풋',
  Badge: '뱃지',
  Sidebar: '사이드 메뉴',
  Combobox: '콤보박스 자동완성',
  Textarea: '텍스트에어리어',
  Progress: '프로그레스바',
  Drawer: '바텀시트',
};
function rankings(key) {
  return (a, b) => {
    const next = a.name.localeCompare(b.name, 'en');
    if (key === 'name') return next;
    if (key === 'group') return a.group.localeCompare(b.group, 'ko') || next;
    if (key === 'systems')
      return (b.survey?.systems || 0) - (a.survey?.systems || 0) || b.projects - a.projects || next;
    return b[key] - a[key] || b.files - a.files || next;
  };
}
function filterIndex() {
  const words = query.value.trim().split(/\s+/).map(norm);
  return index.filter((i) => {
    const hay = norm(
      [i.name, i.family, i.label, i.group, text[i.name] || '', i.name.startsWith('Chat') ? '채팅' : ''].join(
        ' ',
      ),
    );
    return words.every((w) => hay.includes(w));
  });
}
function listNames(reveal = false) {
  const order = $('order').value;
  const items = filterIndex().sort(rankings(order));
  const exact = items.findIndex((i) => norm(i.name) === norm(query.value));
  if (order !== 'group' && exact > 0) items.unshift(...items.splice(exact, 1));
  $('found').textContent = items.length + '개' + (order === 'projects' ? '' : ' · 앱 수');
  let prev;
  names.innerHTML =
    items
      .map((item) => {
        const subtitle = order === 'group' && prev !== item.group ? '<h3>' + esc(item.group) + '</h3>' : '';
        prev = item.group;
        return (
          subtitle +
          '<a href="#' +
          item.name +
          '" aria-label="' +
          esc(item.name + ' ' + item.label + ' 사용 앱 ' + item.projects + '곳') +
          '" ' +
          (view !== 'usage' && view !== 'pairs' && item === active ? 'aria-current="page"' : '') +
          '><span>' +
          wrapName(item.name) +
          '</span><span aria-hidden="true">' +
          item.projects +
          '</span></a>'
        );
      })
      .join('') || '<p class="nothing">검색 결과가 없습니다.</p>';
  if (reveal) names.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  else names.scrollTop = 0;
}
function showLibrary(open) {
  const expanded = open && small.matches;
  document.body.classList.toggle('menu', expanded);
  $('libraryTitle').hidden = !expanded;
  $('library').setAttribute('role', expanded ? 'main' : 'complementary');
  $('browse').setAttribute('aria-expanded', String(expanded));
  $('browse').setAttribute('aria-label', expanded ? '목록 닫기' : '컴포넌트 목록');
  $('browse').innerHTML = icon(expanded ? 'close' : 'menu');
  if (expanded) {
    names.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
    query.focus();
  }
}
function note(i) {
  return '<div class="test"><strong>iu에서 확인할 것</strong><p>' + esc(i.trial) + '</p></div>';
}
function recommendations(i) {
  return (
    '<div class="recommend"><strong>먼저 볼 자료</strong><div>' +
    i.references
      .filter((r) => r.pick)
      .sort((a, b) => a.pick - b.pick)
      .map((r) => linked(r.url, r.source + (r.match === 'related' ? ' (보조)' : '')))
      .join('') +
    '</div></div>'
  );
}
function caption(i) {
  const count =
    view === 'code'
      ? '<a class="toUsage" href="#usage">사용 현황 ' + icon('arrow') + '</a>'
      : '<a class="toUsage" href="#' +
        i.name +
        '/code">같은 이름을 쓴 앱 ' +
        i.projects +
        ' / ' +
        stats.apps +
        ' ' +
        icon('arrow') +
        '</a>';
  return (
    '<div class="context"><span>' +
    esc(i.group) +
    '</span><span aria-hidden="true">/</span>' +
    esc(i.label) +
    '</div>' +
    '<div class="titleLine"><h1 class="' +
    (i.name.length > 16 ? 'long' : '') +
    '">' +
    wrapName(i.name) +
    '</h1>' +
    count +
    '</div>' +
    '<p class="lead">' +
    esc(i.observe) +
    '</p>'
  );
}
const directionButtons = (label) =>
  '<button class="icon" data-step="-1" aria-label="이전 ' +
  label +
  '">' +
  icon('back') +
  '</button>' +
  '<button class="icon" data-step="1" aria-label="다음 ' +
  label +
  '">' +
  icon('next') +
  '</button>';
function picture(img, key, name = active.name, shared) {
  // Each row uses the same scale for both components. The window affects
  // only the thumbnail, leaving the original capture available on zoom.
  let start = '',
    style = '',
    end = '';
  if (shared) {
    const { x = 0, y = 0, width, height } = img.area || img;
    const max = width * Math.min(1, 232 / shared.height);
    start =
      '<i class="window" style="width:' +
      (100 * width) / shared.width +
      '%;max-width:' +
      max +
      'px;aspect-ratio:' +
      width +
      '/' +
      height +
      '">';
    style =
      ' style="width:' +
      (100 * img.width) / width +
      '%;left:' +
      (-100 * x) / width +
      '%;top:' +
      (-100 * y) / height +
      '%"';
    end = '</i>';
  }
  return (
    '<button class="frame ' +
    (img.source === 'iu' ? 'current' : '') +
    '" data-zoom="' +
    key +
    '" aria-label="' +
    esc(img.source + ' ' + name) +
    ' 예제 확대">' +
    start +
    '<img src="' +
    img.src +
    '" alt="' +
    esc(img.source + '의 ' + name + ' 예제') +
    '" width="' +
    img.width +
    '" height="' +
    img.height +
    '"' +
    style +
    '>' +
    end +
    '<span>' +
    icon('enlarge') +
    '</span></button>'
  );
}
function foot(img, item = active) {
  const metric = item.measured.find(
    (b) => b.system === img.source && (img.source === 'iu' || b.url === img.url),
  );
  let size = img.source === 'iu' ? '현재 문서 예제' : '';
  if (img.fixture) size = 'iu 예제 그림으로 비교';
  if (item.name === 'Image' && img.source === 'SEED React') size = '대체 이미지';
  if (metric && ['Button', 'Input', 'Select', 'Tabs', 'Checkbox', 'Switch'].includes(item.name)) {
    const side = ['Checkbox', 'Switch'].includes(item.name);
    size = side ? '표시 ' + metric.width + ' × ' + metric.height + 'px' : '높이 ' + metric.height + 'px';
    if (metric.font) size += ' · 글자 ' + metric.font + 'px';
  }
  if (view === 'pairs') {
    const ref = item.references.find((r) => r.url === img.url);
    const title = ref ? ref.topic + (ref.match === 'related' ? ' (보조)' : '') : item.name;
    const anchor = ref
      ? linked(img.url, title)
      : '<a href="#' + item.name + '">' + title + ' ' + icon('arrow') + '</a>';
    return '<div class="figureFoot">' + anchor + '<span>' + size + '</span></div>';
  }
  return (
    '<div class="figureFoot"><span>' + size + '</span>' + (img.url ? linked(img.url, '원문') : '') + '</div>'
  );
}
function stage(i) {
  if (!i.images.length) return '';
  const left = i.images[0];
  const peer = i.images.length > 1;
  return (
    '<section class="comparison ' +
    (peer ? '' : 'single') +
    '" aria-label="문서 예제 비교">' +
    '<figure><div class="figureHead"><strong>iu</strong></div>' +
    picture(left, 0) +
    foot(left) +
    '</figure>' +
    (peer
      ? '<figure><div class="figureHead" id="peerTools">' +
        (i.images.length > 2
          ? '<label class="selectFrame"><select aria-label="비교할 예제" id="source">' +
            i.images
              .slice(1)
              .map((img, j) => option(j + 1, img.source))
              .join('') +
            '</select>' +
            icon('down') +
            '</label>' +
            '<div class="paging"><span id="position"></span>' +
            directionButtons('예제') +
            '</div>'
          : '<strong>' + esc(i.images[1].source) + '</strong>') +
        '</div><div id="peer" aria-live="polite"></div></figure>'
      : '') +
    '</section>'
  );
}
function setPhoto(next, remember = true) {
  const peers = active.images.length - 1;
  if (peers < 1 || !$('peer')) return;
  photo = 1 + ((next - 1 + peers) % peers);
  if ($('source')) {
    $('source').value = String(photo);
    $('position').textContent = photo + ' / ' + peers;
  }
  const img = active.images[photo];
  if (remember) preferredSource = img.source;
  const parent = $('peer');
  const frame = parent.querySelector('button');
  if (!frame) parent.innerHTML = picture(img, photo) + foot(img);
  else {
    // Keep the same button so closing the dialog restores keyboard focus.
    frame.dataset.zoom = photo;
    frame.setAttribute('aria-label', img.source + ' ' + active.name + ' 예제 확대');
    const image = new Image(img.width, img.height);
    image.alt = img.source + '의 ' + active.name + ' 예제';
    image.src = img.src;
    frame.querySelector('img').replaceWith(image);
    parent.querySelector('.figureFoot').outerHTML = foot(img);
  }
}
function rescale() {
  const region = $('large'),
    mag = $('magnify').value;
  const img = gallery[enlarged];
  const image = region.querySelector('img');
  region.classList.toggle('fit', mag === 'fit');
  image.style.width = mag === 'fit' ? '' : img.width * Number(mag) + 'px';
  region.scrollTo(0, 0);
}
$('magnify').onchange = rescale;
function zoom(next) {
  const images = gallery;
  enlarged = (next + images.length) % images.length;
  const img = images[enlarged];
  const name = img.name || active.name;
  if (view !== 'pairs' && enlarged > 0 && photo !== enlarged) setPhoto(enlarged);
  $('large').innerHTML =
    '<img src="' +
    img.src +
    '" width="' +
    img.width +
    '" height="' +
    img.height +
    '" alt="' +
    esc(name + ' · ' + img.source) +
    '">';
  $('viewTitle').textContent = name + ' · ' + img.source + (img.fixture ? ' · iu 예제 그림' : '');
  $('original').hidden = !img.url;
  if (img.url) $('original').href = img.url;
  else $('original').removeAttribute('href');
  if (!viewer.open) {
    $('navigate').innerHTML = images.length > 1 ? '<span id="pageNo"></span>' + directionButtons('화면') : '';
    $('magnify').value = 'fit';
    viewer.showModal();
  }
  if ($('pageNo')) $('pageNo').textContent = enlarged + 1 + ' / ' + images.length;
  rescale();
}
function tabs(i) {
  return (
    '<nav class="sectionTabs" aria-label="상세 자료">' +
    '<a href="#' +
    i.name +
    '" ' +
    (view === 'references' ? 'aria-current="page"' : '') +
    '>레퍼런스 <span>' +
    i.references.length +
    '</span></a>' +
    (i.measured.length
      ? '<a href="#' +
        i.name +
        '/measure" ' +
        (view === 'measure' ? 'aria-current="page"' : '') +
        '>실측 비교 <span>' +
        i.measured.length +
        '</span></a>'
      : '') +
    '<a href="#' +
    i.name +
    '/code" ' +
    (view === 'code' ? 'aria-current="page"' : '') +
    '>앱 코드 <span>' +
    i.projects +
    '</span></a></nav>'
  );
}
function referenceTools(i) {
  const types = Object.entries(kinds).filter(([key]) => i.references.some((r) => r.type === key));
  return (
    '<div class="tools"><label class="selectFrame"><select id="kind" aria-label="자료 유형">' +
    option('', '전체 유형') +
    types.map(([key, title]) => option(key, title)).join('') +
    '</select>' +
    icon('down') +
    '</label>' +
    '<label class="search">' +
    icon('search') +
    '<input id="needle" aria-label="출처나 주제 검색" placeholder="출처나 주제" type="search" autocomplete="off"></label>' +
    '<label class="only"><input id="direct" type="checkbox"> 직접 관련만</label><span role="status" id="count"></span></div><div id="refs"></div>'
  );
}
function references() {
  const kind = $('kind').value,
    needle = norm($('needle').value);
  const items = active.references.filter(
    (r) =>
      (!kind || r.type === kind) &&
      (!$('direct').checked || r.match === 'direct') &&
      norm([r.source, r.topic, r.url, kinds[r.type]].join(' ')).includes(needle),
  );
  const more = items.filter((r) => r.match === 'related').length;
  $('count').textContent = '직접 ' + (items.length - more) + (more ? ' · 보조 ' + more : '');
  $('refs').innerHTML =
    items
      .sort(
        (a, b) =>
          a.match.localeCompare(b.match) ||
          (a.pick || 4) - (b.pick || 4) ||
          Number(!['screen', 'product', 'gallery'].includes(a.type)) -
            Number(!['screen', 'product', 'gallery'].includes(b.type)) ||
          a.source.localeCompare(b.source),
      )
      .map(
        (r) =>
          '<a class="resource" ' +
          external(r.url) +
          '><b>' +
          esc(r.source) +
          '</b><span>' +
          esc(r.topic) +
          '</span><small>' +
          (r.match === 'related' ? '보조 · ' : '') +
          kinds[r.type] +
          '</small>' +
          icon('out') +
          '</a>',
      )
      .join('') ||
    '<div class="nothing">해당 조건의 자료가 없습니다. <button id="clear" class="link">조건 지우기</button></div>';
}
function examples(i) {
  const details = i.appLinks.slice().sort((a, b) => b.files - a.files);
  const names = details.length
    ? '<div class="exampleLinks">' +
      details
        .map(
          (e) =>
            '<a class="resource" ' +
            external(e.example) +
            '><b>' +
            esc(e.repository) +
            '</b><span>' +
            num(e.files) +
            '개 파일</span><small>태그 ' +
            num(e.uses) +
            '회</small>' +
            icon('out') +
            '</a>',
        )
        .join('') +
      '</div>'
    : '';
  const properties = i.props.length
    ? '<div class="attributes"><h2>자주 명시한 속성</h2><div>' +
      i.props
        .map(
          (p) =>
            '<span><code>' + esc(p.attribute) + '</code> ' + num(p.uses) + '회 · 앱 ' + p.apps + '개</span>',
        )
        .join('') +
      '</div></div>'
    : '';
  return (
    '<div class="usageIntro"><p>' +
    (details.length
      ? '공개 앱 ' +
        stats.apps +
        '개 중 <b>' +
        i.projects +
        '개</b>에서 같은 이름을 확인했습니다. ' +
        num(i.files) +
        '개 파일에 태그가 ' +
        num(i.uses) +
        '번 나옵니다. 각 행은 첫 사용 위치로 연결됩니다.'
      : '공개 앱 ' +
        stats.apps +
        '개에서 이 이름의 JSX 태그를 찾지 못했습니다. 별칭이나 비슷한 역할의 다른 이름은 집계에 포함되지 않습니다.') +
    '</p>' +
    (i.survey
      ? '<p>' +
        linked(i.survey.url, 'The Component Gallery') +
        '의 ' +
        esc(i.survey.category) +
        ' 분류에는 ' +
        i.survey.systems +
        '개 디자인 시스템의 예제 ' +
        i.survey.examples +
        '개가 있습니다.</p>'
      : '') +
    '</div>' +
    (i.name === 'Button'
      ? '<p class="groups">한 부모 안에 Button이 둘 이상인 ' +
        num(stats.groups) +
        '묶음 중 모든 버튼의 variant가 고정된 ' +
        stats.literalGroups +
        '묶음을 비교했습니다. ' +
        stats.mixedGroups +
        '묶음은 서로 다른 값을, ' +
        (stats.literalGroups - stats.mixedGroups) +
        '묶음은 같은 값을 썼습니다.</p>'
      : '') +
    properties +
    names +
    '<p class="hint">같은 이름의 태그를 집계했습니다. 한 번 선언한 목록 항목이 실제 화면에는 여러 번 나타날 수 있습니다.</p>'
  );
}
function detail(i) {
  gallery = i.images;
  const refs = view === 'references';
  const content = refs
    ? referenceTools(i) +
      '<p class="hint">보조 자료는 관련 동작이나 비슷한 사용 맥락을 다룹니다. 외부 화면 모음은 전체 열람에 로그인이 필요할 수 있습니다.</p>'
    : view === 'code'
      ? examples(i)
      : measures(i);
  main.innerHTML =
    '<article class="detail">' +
    caption(i) +
    (refs ? stage(i) + note(i) + recommendations(i) : '') +
    tabs(i) +
    content +
    '</article>';
  if (view === 'measure') setupStates(i);
  if (!refs) return;
  const match = i.images.findIndex((img) => img.source === preferredSource);
  setPhoto(match > 0 ? match : 1, false);
  if ($('source')) $('source').onchange = () => setPhoto(Number($('source').value));
  for (const key of ['needle', 'kind', 'direct']) $(key).oninput = references;
  references();
}
function compareRoles(key) {
  const n = Math.max(
    0,
    pairs.findIndex((p) => p.key === key),
  );
  const pair = pairs[n];
  const focused = document.activeElement?.id;
  const pageLink = (step, label, path, id) =>
    '<a class="icon" id="' +
    id +
    '" href="#pairs/' +
    pairs[(n + step + pairs.length) % pairs.length].key +
    '" aria-label="' +
    label +
    ' 조합">' +
    icon(path) +
    '</a>';
  gallery = [];
  const rows = pair.rows
    .map(({ source, urls }) => {
      const images = pair.names.map((name, j) =>
        lookup.get(name).images.find((img) => img.source === source && img.url === urls[j]),
      );
      const visible = images.every(Boolean);
      const areas = visible ? images.map((img) => img.area || img) : [];
      const shared = visible && {
        width: Math.max(...areas.map((area) => area.width)),
        height: Math.max(...areas.map((area) => area.height)),
      };
      const cells = pair.names
        .map((name, j) => {
          const img = visible ? images[j] : { source, url: urls[j] };
          const image = visible ? picture(img, gallery.push({ ...img, name }) - 1, name, shared) : '';
          return '<figure>' + image + foot(img, lookup.get(name)) + '</figure>';
        })
        .join('');
      return '<section class="pairRow"><h2>' + esc(source) + '</h2>' + cells + '</section>';
    })
    .join('');
  main.innerHTML =
    '<article class="pairStudy summary">' +
    '<div class="listTools"><label class="selectFrame"><select id="pairChoice" aria-label="비교할 조합">' +
    pairs.map((p) => option(p.key, p.names.join(' · '))).join('') +
    '</select>' +
    icon('down') +
    '</label>' +
    '<div class="paging"><span>' +
    (n + 1) +
    ' / ' +
    pairs.length +
    '</span>' +
    pageLink(-1, '이전', 'back', 'pairPrev') +
    pageLink(1, '다음', 'next', 'pairNext') +
    '</div></div>' +
    '<h1>' +
    esc(pair.title) +
    '</h1><p class="lead">' +
    esc(pair.observation) +
    '</p>' +
    '<div class="test"><strong>iu에서 확인할 것</strong><p>' +
    esc(pair.trial) +
    '</p></div>' +
    (gallery.length
      ? '<p class="hint">같은 출처의 두 예제는 같은 배율로 표시합니다. 화면을 누르면 전체 캡처를 볼 수 있습니다.</p>'
      : '') +
    '<div class="pairRows">' +
    rows +
    '</div></article>';
  document.title = pair.title + ' · iu 레퍼런스';
  $('pairs').href = '#pairs/' + pair.key;
  $('pairChoice').value = pair.key;
  $('pairChoice').onchange = () => {
    location.hash = 'pairs/' + $('pairChoice').value;
  };
  if (['pairChoice', 'pairPrev', 'pairNext'].includes(focused)) $(focused).focus({ preventScroll: true });
}
function overview() {
  main.innerHTML =
    '<article class="summary"><div class="context">' +
    stats.date +
    ' 수집</div><h1>사용 현황</h1>' +
    '<p class="lead">공개 앱 ' +
    stats.apps +
    '개, JSX 파일 ' +
    num(stats.samples) +
    '개에서 같은 이름의 태그를 셌습니다. 사용 앱 수와 파일 수를 함께 보면 특정 앱에 사용이 몰린 경우를 구별할 수 있습니다.</p>' +
    measureLinks() +
    '<details><summary>집계 기준과 한계</summary><p>한 앱의 여러 파일에서 같은 태그를 써도 사용 앱은 한 곳입니다. 다른 이름과 복합 태그는 빠질 수 있고 이름이 같은 다른 역할이 섞일 수 있습니다. 0은 같은 이름을 찾지 못한 경우입니다.</p>' +
    '<p>디자인 시스템 수는 ' +
    linked('https://component.gallery/components/', 'The Component Gallery') +
    '의 ' +
    stats.gallery +
    '개 분류, 예제 ' +
    num(stats.galleryExamples) +
    '개에서 분류별로 서로 다른 시스템 이름을 센 수치입니다. 대시는 직접 대응하는 분류가 없다는 뜻입니다. 제품별 선호도나 시장 점유율은 알 수 없습니다.</p></details>' +
    '<div class="listTools"><label class="selectFrame"><select id="sort" aria-label="사용 현황 정렬">' +
    [
      ['projects', '사용 앱 순'],
      ['files', '파일 수 순'],
      ['uses', '태그 수 순'],
      ['systems', '디자인 시스템 순'],
      ['name', '이름순'],
    ]
      .map(([k, v]) => option(k, v))
      .join('') +
    '</select>' +
    icon('down') +
    '</label>' +
    '<span id="summaryCount"></span></div>' +
    '<div class="rank headings"><span>컴포넌트</span><span>사용 앱</span><span>파일</span><span>태그</span><span>디자인 시스템</span></div><div id="ranks"></div></article>';
  $('sort').value = sort;
  $('sort').onchange = () => {
    sort = $('sort').value;
    rankList();
  };
  rankList();
}
function rankList() {
  const list = filterIndex().sort(rankings(sort));
  $('summaryCount').textContent = list.length + '개';
  $('ranks').innerHTML =
    list
      .map(
        (i) =>
          '<a class="rank" href="#' +
          i.name +
          '/code" aria-label="' +
          esc(
            i.name +
              ' 사용 앱 ' +
              i.projects +
              '개, 파일 ' +
              i.files +
              '개, 태그 ' +
              i.uses +
              '개' +
              (i.survey ? ', 디자인 시스템 ' + i.survey.systems + '개' : ''),
          ) +
          '"><b>' +
          wrapName(i.name) +
          '</b>' +
          '<span class="breadth"><meter aria-hidden="true" min="0" max="' +
          stats.apps +
          '" value="' +
          i.projects +
          '"></meter>' +
          i.projects +
          '</span>' +
          '<span>' +
          num(i.files) +
          '</span><span>' +
          num(i.uses) +
          '</span><span>' +
          (i.survey ? '<span>' + i.survey.systems + '</span>' : '—') +
          '</span></a>',
      )
      .join('') || '<p class="nothing">검색 결과가 없습니다.</p>';
}
function render(route = location.hash) {
  if (viewer.open) viewer.close();
  const [name, section] = route.slice(1).split('/');
  view =
    name === 'usage' || name === 'pairs'
      ? name
      : section === 'code'
        ? 'code'
        : section === 'measure' && lookup.get(name)?.measured.length
          ? 'measure'
          : 'references';
  const tab = view === 'usage' ? 'overview' : view === 'pairs' ? 'pairs' : 'compare';
  if (tab === 'compare') {
    active = lookup.get(name) || lookup.get('Button');
    if (!filterIndex().includes(active)) query.value = '';
  }
  showLibrary(false);
  $('compare').href = '#' + active.name;
  for (const id of ['overview', 'pairs', 'compare']) {
    if (id === tab) $(id).setAttribute('aria-current', 'page');
    else $(id).removeAttribute('aria-current');
  }
  document.title = (view === 'usage' ? '사용 현황' : active.name) + ' · iu 레퍼런스';
  listNames(true);
  if (view === 'pairs') compareRoles(section);
  else if (view === 'usage') overview();
  else detail(active);
  main.scrollTop = 0;
}
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button?.hasAttribute('data-step')) {
    const d = Number(button.dataset.step);
    if (viewer.open) zoom(enlarged + d);
    else setPhoto(photo + d);
  } else if (button?.hasAttribute('data-zoom')) {
    zoom(Number(button.dataset.zoom));
  } else if (button?.id === 'clear') {
    $('kind').value = '';
    $('needle').value = '';
    $('direct').checked = false;
    references();
    $('needle').focus();
  }
  const link = event.target.closest('a[href^="#"]');
  if (link) {
    showLibrary(false);
    if (location.hash === link.hash) main.scrollTop = 0;
    if (!link.closest('.pairStudy .paging') && (event.detail === 0 || small.matches))
      main.focus({ preventScroll: true });
  }
});
$('browse').onclick = () => showLibrary(!document.body.classList.contains('menu'));
$('skip').onclick = () => {
  showLibrary(false);
  main.focus();
};
$('close').onclick = () => viewer.close();
viewer.onclick = (e) => {
  if (e.target === viewer) viewer.close();
};
$('order').onchange = () => listNames(true);
query.oninput = () => {
  listNames();
  if (view === 'usage') rankList();
};
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (viewer.open) {
    if (e.target === $('magnify') || (e.target === $('large') && e.target.scrollWidth > e.target.clientWidth))
      return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      zoom(enlarged + (e.key === 'ArrowRight' ? 1 : -1));
    }
    return;
  }
  if (e.key === '/' && !e.target.matches('input,select')) {
    e.preventDefault();
    showLibrary(true);
    query.focus();
    query.select();
  } else if (e.key === 'Escape' && document.body.classList.contains('menu')) {
    showLibrary(false);
    $('browse').focus();
  } else if (e.target === query && e.key === 'Enter') {
    const first = names.querySelector('a');
    if (first) {
      e.preventDefault();
      first.click();
    }
  } else if (e.key === 'ArrowDown' && e.target === query) {
    e.preventDefault();
    names.querySelector('a')?.focus();
  } else if (names.contains(e.target) && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault();
    const links = [...names.querySelectorAll('a')];
    const next = links.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
    if (next < 0) query.focus();
    else links[next]?.focus();
  }
});
small.addEventListener('change', () => showLibrary(false));
window.addEventListener('hashchange', () => render());
$('stamp').textContent = stats.date + '  ·  ' + num(stats.urls) + '개 출처 링크';
const score = (i, src) => {
  if (src === 'iu') return -1;
  if (i.images.find((img) => img.source === src)?.fixture) return 0;
  const explicit = i.references.find((r) => r.source === src && r.pick);
  if (explicit) return explicit.pick;
  const preferred = [
    'GitHub Primer',
    'SEED React',
    'Toss TDS Mobile',
    'React Aria',
    'Meta Astryx',
    'Kobalte · Solid',
    'shadcn/ui',
    'Chakra UI',
    'Mantine',
  ].indexOf(src);
  return preferred === -1 ? 40 : preferred + 4;
};
for (const item of index) item.images.sort((a, b) => score(item, a.source) - score(item, b.source));
render();
