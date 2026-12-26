# iu 컴포넌트 레퍼런스 조사

2026년 12월 26일 · [TODO 126개 항목](../../todo.md) · 공개 컴포넌트 137개 · 기준 커밋 `c947f91`

**iu는 탭과 분할 선택에 같은 모양의 선택 표시를 쓴다.** 프로필 탭과 디자인·리서치 보기 전환에서 모두 둥근 테두리와 파란 면이 함께 움직인다. 두 예제를 모두 확보한 외부 네 곳에서는 선택한 탭의 글자 아래에 선이 있고, 분할 선택은 묶음 안에서 한 칸이 밝게 채워진다. [역할 비교](evidence/pairs.tsv)에는 이처럼 같은 출처에서 대조할 수 있는 조합 13가지를 정리했다.

| 출처 | 탭과 연결된 내용 | 한 묶음에서 고르는 값 |
| --- | --- | --- |
| iu | [프로필·보안](../../apps/docs/src/pages/examples/Tabs.tsx) | [디자인·리서치 등 보기 전환](../../apps/docs/src/pages/examples/SegmentedControl.tsx) |
| GitHub Primer | [Underline Panels](https://primer.style/product/components/underline-panels/) | [Segmented Control](https://primer.style/product/components/segmented-control/) |
| Chakra UI | [Tabs](https://chakra-ui.com/docs/components/tabs) | [Segmented Control](https://chakra-ui.com/docs/components/segmented-control) |
| SEED React | [Tabs](https://seed-design.io/react/components/tabs) | [Segmented Control](https://seed-design.io/react/components/segmented-control) |
| Toss TDS Mobile | [Tab](https://tossmini-docs.toss.im/tds-mobile/components/tab/) | [Segmented Control](https://tossmini-docs.toss.im/tds-mobile/components/segmented-control/) |

**설정 화면에서는 체크박스와 라벨의 비율부터 본다.** iu에서는 16px 글자 옆에 한 변 34px인 네모가 4px 간격으로 붙는다. 외부 예제 9개의 네모는 16~24px였고, 라벨이 있는 7곳의 간격은 6~12px였다. 7곳 모두 글자를 눌러도 선택됐다. 작은 표식과 넓은 클릭 영역은 함께 구현할 수 있다. [실측값](evidence/controls.tsv) · [Primer](https://primer.style/product/components/checkbox/) · [SEED](https://seed-design.io/react/components/checkbox)

**버튼과 입력창은 지금처럼 높이를 맞춘다.** 둘 다 측정한 외부 6곳은 각자 32·36·40px 중 하나를 썼고, 같은 시스템 안에서는 두 높이가 모두 일치했다. iu도 둘 다 40px다. 한 줄에서 입력창과 버튼이 정렬되는 비율을 유지할 근거다. [버튼 실측](evidence/buttons.tsv) · [입력 실측](evidence/controls.tsv)

| 찾는 자료 | 내용 |
| --- | --- |
| [조사 뒤 달라진 예제](changes.md) | 137개 컴포넌트의 소스와 직접 확인할 동작. 본문의 실측값과 화면은 위 기준 커밋의 기록이다. |
| [컴포넌트별 노트](guide.md) | 이름마다 먼저 볼 자료 3개, 비교할 점, iu에서 재현할 상황. 총 411개 추천 |
| [역할 비교](evidence/pairs.tsv) | 13가지 조합에서 직접 확인한 차이와 비교 시나리오. iu 13쌍, 외부 예제 44쌍 |
| [전체 출처 목록](links.tsv) | 160개 호스트의 중복 없는 URL 3,186개. 컴포넌트별 직접 관련 3,007건과 보조 842건 |
| [앱별 사용량](evidence/use.tsv) · [코드 위치](evidence/examples.tsv) | 공개 앱 16개의 파일 수와 태그 수, 해당 줄을 여는 고정 커밋 링크 |
| [컴포넌트별 보급 범위](evidence/gallery.tsv) | The Component Gallery의 60개 분류, 예제 2,563건에서 센 분류별 시스템 수 |
| [화면 목록](evidence/previews.tsv) · [측정 방법](evidence/README.md) | 문서 예제 454장, 상태별 화면 76장의 출처·크기와 실측 재현 방법 |

## 자주 쓰이는 컴포넌트의 특징

### 1. 같은 종류의 동작끼리 강약을 조절한다

16개 앱 모두에서 Button을 찾았다. 5,018개 중 `variant`를 명시한 태그는 2,802개였다. 이 중 `secondary` 743개, `outline` 685개, `ghost` 591개로 합하면 72%다. 세 이름 중 하나라도 쓴 앱은 7개이고, 그중 두 앱이 2,019건 중 1,202건을 차지했다. 기본값의 모양은 앱마다 다르다. 이 비율을 모든 버튼의 권장 배분으로 쓸 수는 없다. [값별 빈도](evidence/button-options.tsv) · [앱별 차이](evidence/button-variants-by-app.tsv)

한 부모 안의 버튼 묶음 549개에서 모든 버튼의 variant가 고정되고 속성 전개가 없는 155개를 따로 봤다. **83개는 서로 다른 강도나 종류를, 72개는 같은 종류를 썼다.** Documenso의 [조직 삭제 창](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/dialogs/admin-organisation-delete-dialog.tsx#L174)과 [이미지 설정](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/forms/editor/editor-content-image-settings.tsx#L70)을 같이 보면 차이가 드러난다. 같은 부모에 선언한 버튼도 조건에 따라 보이는 조합이 달라질 수 있다. [묶음 전체](evidence/button-groups.tsv)

iu에서 저장과 취소는 시각적 우선순위를 달리하고, 실행 취소와 다시 실행은 같은 강도로 묶어 본다. 파괴적인 동작은 대상 이름과 결과를 알 수 있는 위치로 옮긴다. 경고색과 유리 반사가 한 줄에서 주의를 놓고 경쟁하는지 확인한다. [SEED Action Button](https://seed-design.io/components/action-button) · [Carbon Button](https://www.carbondesignsystem.com/building-blocks/core/components/button/guidelines)

### 2. 값이 언제 확정되는지 모양과 동작으로 알려 준다

[Primer의 스위치 지침](https://primer.style/product/components/toggle-switch/guidelines/)은 즉시 적용되는 설정과 제출할 선택을 구별한다. 여러 항목을 고르고 저장하는 경우에는 체크 표식, 즉시 적용할 때는 손잡이의 끝 위치가 값의 성격을 전달한다. 하나만 고를 때는 [라디오 그룹](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)으로 전체 선택지를 동시에 보여줄 수 있다.

- Checkbox 324건 중 250건, Switch 320건 중 225건은 `checked`를 명시했다. Select 489건 중 435건은 `value`를 명시했다. 실제 제품은 화면 밖에서 바뀐 값도 반영해야 한다. [속성별 집계](evidence/props.tsv)
- 외부 스위치 9곳 모두 배경색이 바뀌었고 8곳에서는 CSS 전환이나 애니메이션 시작도 관찰됐다. 체크박스 9곳은 6곳에서 감지됐다. 두 종류 모두 전환 전후 표식의 너비와 높이는 같았다. [상태 실측](evidence/controls.tsv)
- iu에서는 체크박스의 네모를 20px, 글자와의 간격을 8px로 둔 안을 현재 안과 비교할 만하다. 라벨 전체와 두 번째 줄까지 누를 수 있게 하고, 조작 영역과 인접 대상 사이의 여백을 따로 검증한다. 이 두 수치는 시험할 후보이며 접근성 기준값과 구별한다. [WCAG의 대상 크기와 간격 설명](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

선택지를 읽고 고르는 Select, 입력하며 찾는 [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), 항상 펼쳐진 Listbox도 각각 시나리오를 둔다. 긴 프로젝트명과 검색 결과 0건, 한글 입력 중 Enter, 확정 전 Esc를 시험하면 세 역할의 차이가 잘 드러난다.

### 3. 움직임이 바뀐 지점을 짚어 준다

[외부 버튼 11곳](evidence/buttons.tsv)에서 첫 텍스트 버튼을 실제로 가리키고 눌러 봤다. 10곳은 호버 시 배경색이 달라졌고, 6곳은 누르는 동안 transform·translate·scale 중 하나가 바뀌었다. 요소 자체에 그라디언트가 있는 사례는 0곳, 그림자가 있는 사례는 2곳이었다. 텍스트형과 아이콘을 포함한 버튼, 모바일 버튼이 섞인 표본이다. 이 집계만으로 재질이나 효과의 선호를 판단할 수는 없다.

iu의 첫 버튼은 높이 40px, 글자 16px에 그라디언트와 그림자를 쓴다. 외부 11곳 중 10곳의 높이는 32~40px였고, 9곳은 글자 14px였다. [Toss 모바일 예제](https://tossmini-docs.toss.im/tds-mobile/components/button/)는 56px에 17px다. 사용 환경을 정한 뒤 크기를 비교해야 한다.

[현재 140ms·200ms 전환](../../packages/iu/src/motion.css.ts)을 출발점으로 누른 버튼, 스위치 손잡이, 탭의 선택 표시, 여닫는 패널이 각각 무엇에 반응하는지 확인한다. 줄 전체나 긴 본문까지 함께 밀리는지, 빠르게 되돌릴 때 이전 애니메이션이 남는지 본다. 동작 감소 설정에서는 이동을 줄여도 선택·성공·실패가 읽혀야 한다. [WCAG 동작 관련 설명](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) · [Base UI 애니메이션](https://base-ui.com/react/handbook/animation)

### 4. 짧은 설명, 작은 조작, 작업 중단의 경계가 분명하다

[오버레이 실측](evidence/overlays.tsv)에서 외부 대화상자 7개는 모두 Enter로 열면 내부로 포커스가 이동했고 Esc로 닫으면 원래 버튼에 돌아왔다. 툴팁 5개는 포인터를 올려 둔 상태에서 Esc로 모두 닫혔다. 팝오버 4개 중 3개에서는 포커스가 안으로 이동했다. 한 예제에서는 포커스가 버튼에 남았으며 이 조건에서 Esc로 닫히지 않았다. 각 문서의 첫 예제만 시험했다.

| 화면에서 할 일 | 비교 기준 |
| --- | --- |
| 도구 이름이나 단축키 확인 | [Primer Tooltip](https://primer.style/product/components/tooltip/)처럼 포인터와 키보드로 같은 정보를 찾는다. 동작에 꼭 필요한 조건은 본문에 남긴다. |
| 현재 항목의 옵션 수정 | [Popover](https://www.radix-ui.com/primitives/docs/components/popover)를 여는 버튼과 선택 내용의 위치 관계를 유지한다. 화면 끝에서 방향이 뒤집힐 때 진입 방향도 확인한다. |
| 결정을 내리고 작업으로 복귀 | [모달 대화상자](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) 안에 검색과 선택을 함께 둔다. 닫은 뒤 다음 작업으로 포커스가 이어지는지 본다. |

16개 앱 모두 Tooltip을 썼다. [속성 집계](evidence/props.tsv)에서 `content`, `label`, `placement`가 반복됐다. 아이콘만 있는 버튼에는 먼저 접근 가능한 이름을 주고 부가 정보가 있을 때 툴팁을 붙인다. [링크](https://www.w3.org/WAI/ARIA/apg/patterns/link/)는 목적지로 이동하는 역할을 유지한다.

### 5. 같은 위치에서 무엇이 달라지는지 예측할 수 있다

- **탭과 보기 전환** — 외부 탭 7곳 중 5곳은 오른쪽 키로 곧바로 다음 탭이 선택됐다. 한 곳은 Enter로 확정했고, 한 곳은 클릭으로 확인했다. [탭 지침](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)과 [SEED Segmented Control](https://seed-design.io/components/segmented-control)을 비교한다. 설정의 하위 페이지를 바꿀 때와 같은 데이터를 목록·격자로 바꿀 때 선택 표시의 범위를 달리한다.
- **표와 목록** — [Carbon 데이터 표](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines)의 헤더·도구·선택 동작과 [APG Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/)의 셀 이동을 비교한다. 읽기 전용 표, 정렬과 다중 선택이 있는 표, 개별 셀 편집기를 나눠 시험한다. 한 곳으로 이동하는 행은 빈자리까지 누를 수 있게 하고 별도 메뉴나 체크박스와 클릭 범위가 겹치지 않게 한다.
- **상태와 로딩** — [Primer의 개수](https://primer.style/product/components/counter-label/)와 [상태](https://primer.style/product/components/state-label/)는 전달하는 정보가 다르다. 모든 행이 정상이라면 이름과 값부터 보이게 하고, 조치할 행에는 글자와 기호를 함께 준다. [Carbon의 로딩 패턴](https://www.carbondesignsystem.com/building-blocks/core/patterns/loading)처럼 목록은 실제 열과 행 높이를 예약하고, 저장 중에는 해당 버튼의 폭을 유지한다.
- **대화와 AI** — [Zulip 전송 확인](https://zulip.com/help/verify-your-message-was-successfully-sent)과 [VS Code 도구 승인](https://code.visualstudio.com/docs/agents/run/approvals)을 비교한다. 정상 메시지는 본문을 먼저 읽게 하고 실패한 메시지 바로 옆에 재시도를 둔다. 도구 호출이 여럿일 때는 승인 대상과 실패 원인을 펼치고 완료한 일은 요약한다.

## 왜 iu의 예제가 비슷하게 보일까

다음은 현재 코드와 문서 화면에서 찾은 단서를 바탕으로 한 디자인 가설이다. 어떤 요소 때문에 사용자가 품질을 낮게 평가했는지 확정하려면 같은 과제를 두 가지 안에서 수행해 봐야 한다.

**여러 역할이 하나의 선택 표시를 쓴다.** [공통 스타일](../../packages/iu/src/primitives.css.ts)의 `item`은 눌림·선택·체크·현재 위치에 색조와 테두리를 함께 준다. [문서 조사](evidence/iu.tsv)에서 처음부터 이 스타일의 요소가 보이는 예제가 20개였다. Listbox, TreeView, NavigationMenu도 포함된다. 특히 [탭](../../packages/iu/src/Disclosure.tsx)과 [분할 선택](../../packages/iu/src/Choices.tsx)은 `choices`의 움직이는 선택 면까지 공유한다. 탭에선 그 움직임을 밑줄로 옮기고 분할 선택에서는 유지해 본다. [목록](../../packages/iu/src/Select.tsx)의 기존 체크 표식이 충분한 곳은 행의 테두리를 줄이고 포커스 표시는 별도로 유지한다. [Primer Underline Panels](https://primer.style/product/components/underline-panels/) · [SEED Tabs](https://seed-design.io/components/tabs)

**클릭을 위한 여백이 표식 자체를 키운다.** [체크박스](../../packages/iu/src/checkbox.css.ts)는 기본 글자 16px에서 1em인 표식 안쪽에 양쪽 0.5em씩 여백이 붙고 테두리가 1px씩 더해져 34px이 된다. [라벨 간격](../../packages/iu/src/selection.css.ts)은 0.25em이다. 표식 바깥의 라벨 영역에서 클릭 여백을 확보하면 텍스트 크기와 표식의 비율을 따로 조정할 수 있다.

**구획이 반복될수록 내용의 우선순위가 흐려진다.** 공통 예제 영역을 쓰는 118개 페이지 중 34개에서 `panel`을 사용했고 처음부터 보이는 곳은 15개였다. 버튼이 있는 예제 50개 중 45개에 보조 버튼 스타일이 있었다. 공통 패널은 기본 1em 안쪽 여백, 테두리와 둥근 모서리를 공유한다. [메시지](../../apps/docs/src/pages/examples/ChatMessage.tsx)와 [작성창](../../apps/docs/src/pages/examples/ChatComposer.tsx)이 한 화면에 있을 때, 기록은 이름·시간·본문 정렬로 읽게 두고 작성창에 유리 표면을 남긴 안을 비교한다.

**첫 예제가 실제 쓰이는 장면을 충분히 보여 주지 못한다.** [버튼 페이지](../../apps/docs/src/pages/ButtonPage.tsx)는 서로 다른 색과 상태를 한 번에 나열한다. [기본 표](../../apps/docs/src/pages/examples/Table.tsx)에는 한 행만 있고, [데이터 표](../../apps/docs/src/pages/examples/DataTable.tsx)에는 길이가 비슷한 프로젝트명이 반복된다. 버튼은 ‘저장·취소’와 ‘실행 취소·다시 실행’을 각각 첫 장면에 놓아 본다. 표는 긴 제목, 금액, 빈 값, 지연된 한 건을 섞는다. 같은 컴포넌트의 사용 맥락을 바꿔 보면 스타일 자체와 예제 구성의 영향을 나눠 볼 수 있다.

### 유리와 움직임을 유지하면서 검토할 순서

[rieul.app의 우선순위](../../todo.md)를 따랐다. [Linear의 구분선 정리](https://linear.app/now/behind-the-latest-design-refresh)와 [모바일 유리 내비게이션 설계](https://linear.app/now/linear-liquid-glass)를 함께 보면, 화면의 경계를 줄이면서 탐색 도구의 재질을 살리는 사례를 확인할 수 있다. [Apple 재질 지침](https://developer.apple.com/design/human-interface-guidelines/materials)과 [디자인 시스템 소개](https://developer.apple.com/videos/play/wwdc2025/356/)도 함께 참고했다. 제공받은 [unslop-ui](https://github.com/felipebasurto/unslop-ui)와 이미지의 조언은 각 요소가 맡은 일을 다시 확인하는 데 사용했다.

| 우선순위 | iu에서 비교할 장면 | 판단 기준 |
| --- | --- | --- |
| 1. 설정 | Checkbox·Switch·Input·Select·Button을 한 폼에 배치 | 어느 값이 즉시 반영되는지, 저장이 필요한지 보인다. 한글 두 줄 라벨을 눌러도 선택되고 실패해도 값과 원인이 남는다. |
| 2. 탐색 | AppShell·Sidebar·Tabs·BottomNavigation을 같은 내용으로 전환 | 유리 탐색 면 아래로 내용이 지나가도 현재 위치와 글자가 읽힌다. 이동한 선택 표시만 짧게 따라온다. |
| 3. 팝업과 명령 | Tooltip·Popover·Dialog·CommandPalette에서 사람을 찾고 추가 | 대화상자 하나에서 끝난다. 검색 결과 수가 바뀌어도 입력 위치가 고정되고 Esc로 작업에 복귀한다. [VS Code Quick Picks](https://code.visualstudio.com/api/ux-guidelines/quick-picks) |
| 4. 목록 | Table·DataTable·DataGrid에 같은 데이터를 넣고 로딩·실패·부분 선택을 재현 | 열의 기준선과 선택이 유지된다. 같은 동작을 하는 행은 누를 수 있는 범위가 같고, 예외만 먼저 눈에 띈다. |
| 5. 대화 | ChatLayout·ChatComposer·ChatMessage·ChatToolCalls에 긴 대화와 승인 대기를 함께 표시 | 유리 입력창과 기록의 위계가 읽힌다. 새 메시지와 실행 중인 줄에만 움직임이 있고 과거 내역을 불러와도 읽는 위치가 보존된다. |

각 장면은 좁은 화면, 키보드만 사용, 동작 감소 설정, 밝고 어두운 배경을 가로질러 스크롤하는 조건에서 반복한다. 구분선을 없앴을 때 포커스나 경계가 사라지는 곳에는 대비를 다시 확보한다. 이 문서의 변경안은 후속 비교 제안이다. 이번 조사에서는 라이브러리와 제품 예제의 스타일을 바꾸지 않았다.

## 어떤 컴포넌트가 널리 쓰였나

가계부·문서·설문·청구·개발 도구 등 [공개 앱 16개](evidence/apps.tsv)의 JSX 파일 11,280개에서 iu와 이름이 일치하는 태그 18,006건을 찾았다. 아래는 10개 이상의 앱에서 관찰된 17개 이름이다. 앱 수, 파일 수 순으로 정렬했다. 표의 마지막 열은 [The Component Gallery](https://component.gallery/components/)의 대응 범주를 제공하는 서로 다른 시스템 이름 수다. [원자료](evidence/use.tsv) · [분류별 집계](evidence/gallery.tsv)

| 공개 이름 | 앱 수 / 16 | 파일 | 태그 | 디자인 시스템 |
| --- | ---: | ---: | ---: | ---: |
| Button | 16 | 2,696 | 5,018 | 82 |
| Tooltip | 16 | 601 | 830 | 62 |
| Checkbox | 14 | 223 | 324 | 76 |
| Link | 13 | 747 | 1,116 | 54 |
| Icon | 13 | 568 | 913 | 42 |
| Select | 13 | 345 | 489 | 69 |
| Switch | 12 | 216 | 320 | 56 |
| Table | 12 | 122 | 122 | 60 |
| Avatar | 12 | 86 | 102 | 36 |
| Dialog | 11 | 566 | 594 | 64 |
| Form | 11 | 330 | 338 | 21 |
| Popover | 11 | 238 | 271 | 47 |
| RadioGroup | 11 | 64 | 73 | 76 |
| Input | 10 | 615 | 971 | 69 |
| Card | 10 | 380 | 490 | 63 |
| Badge | 10 | 320 | 544 | 65 |
| Tabs | 10 | 176 | 194 | 69 |

- **앱 수와 출현 횟수** — Text는 1,672건이 6개 앱에 모였다. Tooltip은 830건이지만 모든 앱에서 확인됐다. 래퍼 한 곳에서 사용한 태그가 화면에서는 수천 번 반복될 수도 있다. 같은 이름의 다른 역할, 별칭, 다른 프레임워크, 기본 HTML 요소를 구별해야 한다. 같은 이름을 찾지 못한 34개 항목의 수요는 이 방식으로 판단하기 어렵다.
- **예제 수와 보급 범위** — [Badge](https://component.gallery/components/badge/)는 예제 118개가 시스템 65곳에, [Button](https://component.gallery/components/button/)은 예제 115개가 시스템 82곳에 걸쳐 있다. Badge는 Tag와 Chip까지 포함한다. Switch는 Toggle, Dialog는 Modal, RadioGroup은 Radio Button, Input은 Text Input 분류와 연결했다. [Supernova의 2023년 별도 조사](https://www.supernova.io/blog/top-ten-most-common-design-system-components)에서도 버튼이 가장 큰 비중을 차지했다. 해당 플랫폼의 구성비이므로 이 표에 합산하지 않았다.
- **다운로드와 실제 사용** — [npm 패키지 106개](evidence/npm.tsv)의 28일 다운로드 수도 모았다. 예를 들어 Radix Portal은 Dialog보다 다운로드가 많지만 같은 이름의 태그는 Portal 4개 앱, Dialog 11개 앱에서 관찰했다. [일괄 패키지의 의존 관계](https://registry.npmjs.org/radix-ui/1.10.0), CI와 캐시가 영향을 준다. 두 값은 측정 대상이 달라 통합 점수를 만들지 않았다.

이 조사는 널리 공급되거나 여러 앱에서 반복해 구현되는 성질을 찾는다. 사용자의 미적 선호, 만족도, 클릭 수, 시장 점유율 또는 인기의 인과관계는 측정하지 않았다.

## 자료를 다시 보는 법

[전체 목록](links.tsv)은 컴포넌트 이름, 관련 정도, 자료 유형, 출처, 주제, URL 순이다. 각 이름에 10~79개 링크가 있고 중앙값은 22개다. 직접 관련된 링크는 컴포넌트마다 최소 5개 호스트에서 찾았다. 같은 원문이 여러 컴포넌트에 쓰여 관계 수와 고유 URL 수가 다르다.

- `direct`는 해당 컨트롤이나 같은 과제를 다룬다. `related`는 주변 동작, 사용 맥락, 구현 또는 접근성 판단을 보완한다. 비슷한 이름도 실제 역할이 다르면 따로 나눴다.
- 제품 가이드와 실제 화면 모음, 디자인 시스템, 라이브러리, 동작 구현, 모바일, 대화·AI, 표준, 갤러리를 구분했다. 예를 들어 [Portal](https://docs.solidjs.com/reference/solid-web/components/portal/)은 [Outline의 사용 줄](https://github.com/outline/outline/blob/5583d46d23148dcb0113663df40770307f3229dd/app/components/CommandBar/CommandBar.tsx#L64)에서 렌더링 위치를, [VisuallyHidden](https://webaim.org/techniques/css/invisiblecontent/)은 접근성 트리에 남는 이름을 확인한다.
- 수집 시점에 HTTP 최종 응답과 제목을 확인했다. 동적 문서 일부는 브라우저로 열어 경로를 추가로 확인했다. 모든 페이지의 전체 본문을 정독하거나 모든 상호작용을 시험한 것은 아니다. Mobbin 등 화면 모음은 일부 원본 열람에 로그인이 필요할 수 있고 링크와 예제는 시간이 지나며 달라질 수 있다.

### 오프라인 비교 도구

저장소 루트에서 다음 명령을 실행하면 외부 패키지나 네트워크 없이 `research/ui-references/dist/references.html`을 만든다.

```sh
node research/ui-references/build.mjs
```

파일을 브라우저로 열고 `/`를 누르면 한글 용도나 컴포넌트 이름을 검색할 수 있다. ‘역할 비교’에서 탭과 분할 선택, 체크박스와 스위치 등 13가지 조합을 고른다. ‘사용 현황’에서 앱 수·파일 수·태그 수·디자인 시스템 수로 정렬한다. ‘실측 비교’는 측정한 9종에서 제공한다. ‘앱 코드’에서 저장소를 선택하면 조사한 커밋의 줄 번호로 이동한다. 외부 원문을 열 때만 인터넷 연결이 필요하다.

이 작업 공간의 `dist/iu-atlas.html`에는 문서 화면과 상태별 캡처가 들어 있다. ‘역할 비교’에서는 같은 행의 두 화면에 같은 배율을 적용한다. 클릭하면 확대되고 좌우 방향키로 이동한다. 출처를 직접 고르면 다른 컴포넌트에서도 가능한 한 같은 출처를 보여 준다. [화면 인덱스](evidence/previews.tsv)와 [생성 코드](build.mjs)는 Git으로 관리하며, 외부 예제가 포함된 이미지와 빌드 결과는 로컬에 둔다. 새로 복제한 저장소에서는 기본 명령으로 노트, 출처, 실측값과 사용 현황을 다시 볼 수 있다.

로컬 캡처가 있는 경우 아래 명령으로 이미지를 포함해 다시 만들 수 있다. 테스트는 저장소의 Playwright와 해당 브라우저 설치가 필요하다.

```sh
cd research/ui-references
node build.mjs --previews dist/previews/index.json dist/frames/buttons.json dist/frames/controls.json
node test.mjs chromium --full
node test.mjs firefox --full
node test.mjs webkit --full
```

브라우저별로 `--full`을 붙이면 530장의 출처와 실제 크기를 인덱스와 대조한다. 기본 빌드만 검사할 때는 이 옵션을 생략한다.

각 JSON은 `name`, `source`, `url`, `path`가 있는 객체 배열이다. `path`는 JSON 기준 PNG 경로다. iu 자체 예제의 URL은 빈 문자열이며 외부 예제는 목록의 원문 URL을 쓴다. 같은 시험용 그림을 사용한 예제에는 `fixture: true`, 상태 캡처에는 `state`를 지정한다. [측정과 캡처 방법](evidence/README.md)에 조건과 한계를 더 자세히 기록했다.
