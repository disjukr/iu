'use strict';

function measureLinks(current) {
  const names = ['Button', 'Checkbox', 'Switch', 'Input', 'Select', 'Tabs', 'Dialog', 'Popover', 'Tooltip'];
  return (
    '<nav class="measureLinks" aria-label="실측 비교"><strong>실측 비교</strong><div>' +
    names
      .filter((name) => lookup.get(name)?.measured.length)
      .map(
        (name) =>
          '<a href="#' +
          name +
          '/measure" ' +
          (name === current ? 'aria-current="page"' : '') +
          '>' +
          name +
          '</a>',
      )
      .join('') +
    '</div></nav>'
  );
}

function describe(i) {
  const key = i.name;
  const peers = i.measured.filter((m) => m.system !== 'iu');
  const current = i.measured.find((m) => m.system === 'iu');
  const range = (items, key) => {
    const values = items.map((m) => Number(m[key])).filter(Number.isFinite);
    if (!values.length) return '—';
    const low = Math.min(...values),
      high = Math.max(...values);
    return low === high ? low + 'px' : low + '~' + high + 'px';
  };
  const sum = (f) => peers.filter(f).length;
  const action = (m) =>
    m.action === 'ArrowRight' ? '→' : m.action === 'ArrowRight+Enter' ? '→ Enter' : '클릭';
  const yes = (x) => (x === '1' ? '예' : x === '0' ? '아니요' : '—');
  const css = (x) => (x === '—' ? '—' : '감지');
  const label = (x) => (x && x !== '—' ? x + 'px' : '—');
  const size = (m) => m.width + ' × ' + m.height;
  const paired = (m) => lookup.get('Button').measured.find((b) => m.system === b.system)?.height;
  if (key === 'Button')
    return {
      line:
        '외부 ' +
        peers.length +
        '곳 중 ' +
        sum((m) => +m.height >= 32 && +m.height <= 40) +
        '곳이 높이 32~40px, ' +
        sum((m) => m.font === '14') +
        '곳이 글자 크기 14px입니다. ' +
        sum((m) => m.hoverChanges.includes('backgroundColor')) +
        '곳이 호버 시 배경색을 바꿨습니다.',
      heads: ['높이', '글자', '전환', '동작 줄이기'],
      cells: (m) => [label(m.height), label(m.font), m.transitionMs + 'ms', m.reducedMs + 'ms'],
      hint: '첫 텍스트 버튼의 기본 CSS 전환 선언 중 가장 긴 값을 읽었습니다. 동작 줄이기는 같은 버튼에 동작 감소 설정을 적용한 결과입니다. 가상 요소와 자식 애니메이션은 제외됩니다.',
    };
  if (key === 'Checkbox' || key === 'Switch') {
    const labeled = peers.filter((m) => m.labelGap && m.labelGap !== '—');
    const gap = range(labeled, 'labelGap');
    const line =
      key === 'Checkbox'
        ? 'iu의 네모는 한 변이 ' +
          current.width +
          'px이고 외부 예제는 ' +
          range(peers, 'width') +
          '입니다. 글자와의 간격은 iu가 ' +
          label(current.labelGap) +
          ', 라벨이 있는 외부 ' +
          labeled.length +
          '곳은 ' +
          gap +
          '입니다.'
        : '외부 ' +
          peers.length +
          '곳 중 ' +
          sum((m) => m.changes.split(',').includes('backgroundColor')) +
          '곳에서 스위치 배경색이 바뀌었습니다. ' +
          sum((m) => m.motion !== '—') +
          '곳에서 CSS 전환이나 애니메이션 시작을 감지했습니다.';
    return {
      line,
      heads: ['표시 크기', '글자 간격', '라벨로 전환', 'CSS 효과'],
      cells: (m) => [size(m), label(m.labelGap), yes(m.labelToggles), css(m.motion)],
      hint:
        '크기는 표시 영역의 너비와 높이(px)입니다. 라벨은 글자 중앙을 클릭해 확인했습니다. 간격과 라벨 열의 대시는 별도 글자가 없는 예제입니다. CSS 효과는 전환 또는 애니메이션 시작을 관찰한 경우만 표시합니다.' +
        (key === 'Switch' ? ' Primer는 설정 이름과 스위치 사이에 상태 문구가 있습니다.' : ''),
    };
  }
  if (key === 'Input' || key === 'Select')
    return {
      line:
        '같은 시스템의 첫 버튼과 높이를 대조했습니다. 두 예제가 모두 있는 외부 ' +
        sum(paired) +
        '곳 중 ' +
        sum((m) => m.height === paired(m)) +
        '곳에서 높이가 같았습니다.',
      heads: ['필드 높이', '버튼 높이', '포커스 전환', '동작 줄이기'],
      cells: (m) => [label(m.height), label(paired(m)), css(m.motion), css(m.reduced)],
      hint:
        '처음 포커스가 이동할 때 필드 테두리를 그리는 요소에서 CSS 전환 또는 애니메이션 시작을 기록했습니다. 대시는 감지한 이벤트가 없는 경우입니다.' +
        (key === 'Select' ? ' 목록을 열기 전의 기본 선택 상자와 직접 만든 트리거가 모두 포함됩니다.' : ''),
    };
  if (key === 'Tabs')
    return {
      line:
        '첫 탭에서 오른쪽 방향키를 눌렀을 때 외부 ' +
        peers.length +
        '곳 중 ' +
        sum((m) => m.action === 'ArrowRight') +
        '곳은 바로 다음 탭을 선택했습니다.',
      heads: ['첫 탭 높이', '전환 방법', 'CSS 효과', '동작 줄이기'],
      cells: (m) => [label(m.height), action(m), css(m.motion), css(m.reduced)],
      hint: '오른쪽 방향키로 포커스만 이동하면 Enter를 누르고, 이동을 관찰할 수 없으면 둘째 탭을 클릭했습니다. 탭 목록 안의 CSS 전환과 애니메이션 시작을 기록했습니다.',
    };
  if (key === 'Tooltip')
    return {
      line:
        '마우스를 올린 상태에서 Esc를 누르자 외부 ' +
        peers.length +
        '곳 중 ' +
        sum((m) => m.escapeClosed === '1') +
        '곳의 툴팁이 닫혔습니다.',
      heads: ['높이', '그림자', '배경 흐림', 'Esc로 닫힘'],
      cells: (m) => [label(m.height), yes(m.shadow), yes(m.blur), yes(m.escapeClosed)],
      hint: '마우스를 올리고 1.45초 뒤 확인했습니다. 그림자와 흐림은 툴팁 요소 자체의 box-shadow와 backdrop-filter만 봤습니다.',
    };
  return {
    line:
      'Enter로 연 뒤 외부 ' +
      peers.length +
      '곳 중 ' +
      sum((m) => m.focusInside === '1') +
      '곳에서 포커스가 안으로 이동했습니다. ' +
      sum((m) => m.escapeClosed === '1' && m.focusOnTrigger === '1') +
      '곳에서 Esc로 닫힌 뒤 원래 버튼에 포커스가 있었습니다.',
    heads: ['폭', '내부 포커스', 'Esc로 닫힘', '이후 버튼 포커스'],
    cells: (m) => [label(m.width), yes(m.focusInside), yes(m.escapeClosed), yes(m.focusOnTrigger)],
    hint: '처음 연 버튼에 포커스를 주고 Enter를 누른 뒤 900ms 후 위치를 읽었습니다. Esc를 누르고 850ms 후 닫힘과 포커스 위치를 따로 확인했습니다.',
  };
}
function measures(i) {
  const { line, heads, cells, hint } = describe(i);
  const stateLabels =
    i.name === 'Button'
      ? [
          ['rest', '기본'],
          ['hover', '호버'],
          ['press', '누름'],
        ]
      : [
          ['off', '꺼짐'],
          ['on', '켜짐'],
        ];
  const withFrames = Object.keys(i.measured[0].frames).length > 0;
  const controls = withFrames
    ? '<fieldset class="states"><legend>같은 배율로 보기</legend><div>' +
      stateLabels
        .map(
          ([value, label], j) =>
            '<label><input type="radio" name="state" value="' +
            value +
            '" ' +
            (!j ? 'checked' : '') +
            '><span>' +
            label +
            '</span></label>',
        )
        .join('') +
      '</div></fieldset>'
    : '';
  const photo = withFrames ? '<th scope="col" class="sampleHead">실제 크기</th>' : '';
  return (
    '<section class="observations"><p>' +
    esc(line) +
    '</p>' +
    controls +
    '<table class="metrics ' +
    (withFrames ? 'withFrames' : '') +
    '" aria-label="' +
    i.name +
    ' 실측"><thead><tr><th scope="col">예제</th>' +
    photo +
    heads.map((h) => '<th scope="col">' + h + '</th>').join('') +
    '</tr></thead><tbody>' +
    i.measured
      .map(
        (m) =>
          '<tr><th scope="row">' +
          (m.system === 'iu' ? 'iu' : linked(m.url, m.system)) +
          '</th>' +
          (withFrames ? '<td class="sample"></td>' : '') +
          cells(m)
            .map((v, j) => '<td data-label="' + heads[j] + '">' + esc(v) + '</td>')
            .join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table><p class="hint">' +
    esc(hint) +
    ' 밝은 테마, 1360 × 980 창에서 지정한 첫 예제 한 건씩을 측정했습니다. 시스템마다 용도와 기본 설정은 다릅니다.</p></section>' +
    measureLinks(i.name)
  );
}
function setupStates(i) {
  const states = main.querySelector('.states');
  if (!states) return;
  const paint = () => {
    const selected = states.querySelector('input:checked');
    const label = selected.nextElementSibling.textContent;
    main.querySelectorAll('.sample').forEach((cell, j) => {
      const { frames, system } = i.measured[j];
      const img = frames[selected.value];
      cell.innerHTML =
        '<img src="' +
        img.src +
        '" width="' +
        img.width +
        '" height="' +
        img.height +
        '" alt="' +
        esc(system + ' ' + i.name + ' ' + label) +
        '">';
    });
  };
  states.onchange = paint;
  paint();
}
