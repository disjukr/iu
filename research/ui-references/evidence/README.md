# 사용 근거와 집계 방식

2026-12-26에 웹·데스크톱 공개 앱 16개에서 UI를 사용하는 방식을 조사했다. 가계부, 청구서, 설문, 전자 서명, 문서, 화이트보드, 개발 도구, 커뮤니케이션, 분석 화면 등이 포함된다. [조사 대상과 커밋](apps.tsv)에 앱별 경로와 리비전을 고정했다. 여기에는 집계치와 원본 위치만 담았다.

## 수치를 읽는 법

- [use.tsv](use.tsv)의 `apps`는 해당 이름을 한 번이라도 사용한 앱 수, `files`는 서로 다른 파일 수, `uses`는 JSX 여는 태그 또는 단일 태그 수다. 우측 열은 저장소별 **파일 수**다. 예를 들어 한 파일의 목록에서 버튼 하나를 200번 반복 렌더링해도 소스에 한 번 선언하면 1건이다.
- [sizes.tsv](sizes.tsv)는 앱마다 집계에 들어온 JSX 파일과 파싱 실패 파일 수를 보여 준다. 앱 규모가 다르므로 도입 범위는 앱 수로 먼저 비교한다. 파일 수는 한 앱 안에서 얼마나 넓게 퍼져 있는지 볼 때 유용하다.
- [examples.tsv](examples.tsv)는 앱·태그별로 수집 순서상 첫 사용처를 정확한 커밋과 줄 번호로 연결한다. 모범 사례 순위와는 관계가 없다. [imports.tsv](imports.tsv)는 직접 가져온 모듈과 명시적으로 제외한 이름 충돌을 남긴다. `(local)`에는 파일 내 선언과 직접 import를 찾지 못한 이름이 섞인다.
- [props.tsv](props.tsv)는 두 앱 이상에서 확인된 속성을 기록한다. 속성 하나마다 그 이름을 사용한 앱 수와 태그 수가 있다. `disabled={false}`도 명시 1회다. 객체 전개는 `{...}` 1회로 세고 내부 값은 추측하지 않는다. 한 태그에 여러 속성이 있어 합계가 100%를 넘을 수 있다.
- [button-options.tsv](button-options.tsv)는 Button의 variant, size, type을 나눠 센다. 고정된 문자열 외에는 `(expression)`에 넣었고 생략한 기본값은 추론하지 않았다. 값이 같은 경우에도 제품마다 색, 높이, 의미가 다를 수 있다.
- [button-variants-by-app.tsv](button-variants-by-app.tsv)는 앱마다 각 variant를 얼마나 자주 쓰는지 보여 준다. 16개 앱 중 9개가 variant를 명시했고 7개에서 secondary, outline, ghost 중 하나 이상이 보였다. 이 세 값 2,019건 중 1,202건은 Langfuse와 Formbricks 두 앱에서 나왔다.
- [button-groups.tsv](button-groups.tsv)에는 한 JSX 요소나 프래그먼트 바로 아래 Button이 두 개 이상 있는 경우를 모았다. 중간에 다른 요소가 있어도 같은 그룹이다. 분기나 반복 안쪽은 별개로 처리한다. 이 표는 선언 관계를 보여 준다. 화면에서 나란히 노출되는지, 다른 CSS가 어떻게 적용되는지는 별도 확인이 필요하다.

15개 앱의 549묶음 중 모든 버튼에 고정된 variant 문자열이 있고 객체 전개가 없는 묶음은 8개 앱의 155개였다. 서로 다른 값을 사용한 묶음이 83개, 모두 같은 값을 사용한 묶음이 72개였다. [조직 삭제 대화상자](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/dialogs/admin-organisation-delete-dialog.tsx#L174)와 [편집기의 이미지 설정](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/forms/editor/editor-content-image-settings.tsx#L70)은 한 앱에서 두 방식을 비교할 수 있는 예다.

## 표본과 한계

[추출기](stream.py)는 지정 경로 아래의 JS, JSX, TSX 중 JSX를 포함한 파일을 읽는다. 테스트·문서·스토리·목업·예제·아이콘·빌드 산출물 등의 경로와 1 MB를 넘는 파일은 제외한다. [집계기](measure.mjs)는 TypeScript 구문 트리에서 iu 공개 이름과 대소문자까지 일치하는 태그를 찾는다. 기본 HTML 태그 10종은 별도 행에 담았다. 라우팅용 Switch, Recharts의 Tooltip, 아이콘과 SVG, 가상화용 Grid, PDF 렌더러 등 명확한 충돌 107건을 제외했다.

라우터의 Link는 탐색 링크로 남겼다. 별칭·간접 래퍼·`Dialog.Root`·`Modal`·`createElement`·다른 프레임워크의 템플릿은 대응하는 이름에 합치지 않는다. 같은 이름이라도 역할이 다를 수 있다. 앱의 공통 UI 코드도 포함되며 화면 노출, 클릭, 고유 사용자 수, 디자인 선호를 측정한 값은 없다. 0은 이 방식에서 관찰되지 않았다는 의미다. 제품군 선택과 JSX 중심의 표본 편향도 있다.

## 별도로 수집한 npm 수치

[npm.tsv](npm.tsv)에는 2026-11-27부터 2026-12-24까지 양 끝을 포함한 28일간 공개 API로 조회한 패키지 106개가 있다. 마지막 열의 주소로 원문을 확인할 수 있다. Radix 모듈, React Aria 모듈, 시스템 전체 패키지, 분야별 도구는 유형을 다르게 표기했다. 공개 API의 [집계 규칙](https://github.com/npm/registry/blob/main/docs/download-counts.md)과 [npm의 해설](https://blog.npmjs.org/post/92574016600/numeric-precision-matters-how-npm-download-counts-work.html)을 참고했다.

일괄 설치, 간접 의존성, CI, 캐시가 수치에 영향을 준다. 예를 들어 [radix-ui 패키지](https://registry.npmjs.org/radix-ui/1.10.0) 자체가 여러 하위 패키지에 의존한다. 설치 횟수를 JSX 사용량과 합산하거나 프레임워크 간 시장 점유율로 환산하지 않는다. 소스를 복사해 사용하는 방식도 이 수치에 제대로 잡히지 않는다.

## 재현

저장소에서 pnpm 의존성을 설치한 뒤 다음을 실행한다. Python 3, curl, Node.js가 필요하다. 처음 실행할 때 공개 아카이브 약 750 MiB를 임시 폴더에 받는다. 외부 프로젝트의 의존성을 설치하거나 그 코드를 실행하는 과정은 없다.

```sh
pnpm --filter iu build
cd research/ui-references/evidence
python3 stream.py "${TMPDIR:-/tmp}/iu-study" | node measure.mjs
```

이 명령은 JSX 집계 TSV를 갱신한다. npm은 URL에 고정한 별도 기간의 API 응답이다. 이 조사에 사용한 iu 공개 이름은 커밋 `c947f91`의 137개다. 같은 표본을 비교하려면 이 버전의 라이브러리 빌드를 사용한다.

## 디자인 시스템에 얼마나 널리 있는가

[The Component Gallery](https://component.gallery/components/)의 60개 분류에서 2026-12-26에 노출된 예제 2,563건을 [gallery.tsv](gallery.tsv)에 집계했다. 각 페이지의 예제 목록에서 `data-design-system-name` 값이 같은 항목을 한 번만 세면 `systems`가 된다. 자료 선택은 [갤러리 운영자의 기준](https://component.gallery/about/)을 따른다. 갤러리에 들어가지 않은 시스템과 각 팀의 비공개 컴포넌트는 알 수 없다.

**분류마다 범위가 다르다.** [배지](https://component.gallery/components/badge)는 Tag와 Chip까지 포함하고 [모달](https://component.gallery/components/modal)은 Dialog와 AlertDialog를 함께 다룬다. 갤러리의 [Stepper](https://component.gallery/components/stepper)는 수량 조절에 가까워 iu의 NumberField로, [Progress indicator](https://component.gallery/components/progress-indicator)는 단계 진행을 다뤄 iu의 Stepper로 연결했다. 범주를 합산해서 단일 순위를 만들지 않았다.

## 실제로 어떻게 그리는가

[buttons.tsv](buttons.tsv)는 공식 문서 11곳과 iu의 첫 텍스트 버튼을 Chromium에서 측정한 값이다. 밝은 테마와 1360 × 980 창을 사용했다. 첫 예제에는 [Material UI의 텍스트 버튼](https://mui.com/material-ui/react-button/), [토스 모바일 버튼](https://tossmini-docs.toss.im/tds-mobile/components/button/), [Radix의 아이콘을 곁들인 버튼](https://www.radix-ui.com/themes/docs/components/button)도 들어간다. 디자인 시스템의 모든 변형이나 제품의 기본값을 대표하지 않는다.

- 크기는 CSS px이다. `height`는 요소의 offsetHeight, `inlinePadding`은 시작 쪽 한 면, `radius`는 왼쪽 위 모서리다. 큰 반지름은 렌더링 시 박스 크기에 맞춰 줄어들 수 있다.
- `shadow`는 요소 자체에 box-shadow 선언이 적용된 경우, `gradient`는 배경 이미지에 그라디언트가 있는 경우에 1이다. 가상 요소, 자식, 외곽선, 필터는 여기에 포함되지 않는다.
- `hoverChanges`는 기본 상태에서 포인터를 올렸을 때, `pressChanges`는 그 상태에서 누르고 있을 때 달라진 CSS 속성이다. 560ms 후에 비교한다. 대시 표시는 관찰한 요소와 속성에서 차이를 찾지 못했다는 뜻이다. 자식 애니메이션이나 잠깐 나타나는 물결 효과는 놓칠 수 있다.
- `transitionMs`와 `reducedMs`는 기본 상태에서 모션 설정별로 가장 긴 CSS 전환 선언값이다. 실제 재생 시간이나 접근성 준수 여부를 판정하지 않는다. 브라우저나 문서 버전, 동적 효과의 시점에 따라 결과가 달라질 수 있다.

[iu.tsv](iu.tsv)는 커밋 `c947f91`의 문서 133개 중 공통 예제 영역 `.example`을 쓰는 118개를 살펴본 결과다. 예제 안에 해당 스타일을 쓰는 요소가 하나라도 있으면 1이다. 공통 헤더의 테마 및 RTL 버튼과 사용법 코드는 제외했다. 마지막 세 열은 초기 레이아웃에서 상자가 생기고 visibility가 visible인 요소로 제한했다. 스크롤 위치나 가림 여부까지 판정하지 않는다. 공통 스타일과 완성된 화면의 유사성은 별개다.

### 선택 상태와 입력

[controls.tsv](controls.tsv)에 Checkbox·Switch·Input·Select·Tabs 예제 43건을 기록했다. [대상 선택자](controls.mjs)와 [문서 경로](demos.mjs)를 고정했다. Button과 같은 1360 × 980 창에서 Chromium의 밝은 테마와 en-US 로캘을 사용했다. 외부 이미지·영상과 쓰기 요청을 차단했다. 라이브 문서가 바뀌면 수치가 달라질 수 있다.

- `width`와 `height`는 눈에 보이는 네모, 스위치 트랙, 입력 외곽, 첫 탭을 그리는 요소의 offsetWidth와 offsetHeight다. 클릭 가능한 영역은 더 클 수 있다. 테두리가 바깥 요소에 있으면 그 요소를 측정했다. 입력과 탭의 폭에는 예제의 문구와 부모 레이아웃이 영향을 준다.
- 체크박스와 스위치는 표시 중앙에 포인터를 올려 둔 뒤 클릭했다. iu의 전체 선택과 부분 선택이 섞이지 않도록 둘째 체크박스인 Email을 썼다. 입력 및 선택 필드는 포커스만 옮겼다. Select에는 기본 select와 직접 만든 트리거가 함께 있다. 탭은 첫 탭의 포커스에서 오른쪽 키, 필요할 때 Enter, 키로 이동을 확인할 수 없으면 둘째 탭 클릭 순으로 시도했다.
- `stateChanged`는 관련 체크·선택 상태가 바뀌었거나 입력 필드에 포커스가 도달했음을 뜻한다. `deltaWidth`와 `deltaHeight`는 조작 750ms 뒤 같은 요소의 크기 차이다. 변화가 0이어도 주변 화면이나 과도 상태가 움직일 수 있다. `changes`는 그 요소 자체의 글자색·배경·윤곽선·그림자·상하 테두리색·글자 굵기 중 달라진 속성이다.
- `motion`은 해당 요소 안의 CSS transitionrun과 animationstart 이벤트다. 탭은 선택 표시를 포함하도록 탭 목록에서 수집했다. `reduced`는 브라우저 동작 감소를 켜고 페이지를 다시 불러온 후 같은 조작을 한 결과다. 대시는 이벤트를 감지하지 못했다는 뜻이다. 자바스크립트 애니메이션, 영역 밖의 형제 요소, 효과의 지속 시간과 강도까지 판단할 수 없다. 동작 감소 중 색상 전환이 남아도 그 자체로 접근성 문제를 뜻하지 않는다.
- 체크박스와 스위치에 보이는 글자가 있으면 선택을 한 번 바꾼 뒤 텍스트 범위와 표시 사각형의 수평 간격을 쟀다. `labelGap`과 `labelFont`는 CSS px 단위다. 글자 중앙을 다시 클릭해 선택이 바뀌면 `labelToggles`가 1이다. [Primer 스위치](https://primer.style/product/components/toggle-switch/)는 설정 이름과 트랙 사이에 상태 문구가 있어 이 간격이 크다. 글자가 없는 예제와 다른 컴포넌트는 세 칸 모두 대시다.

### 대화상자, 팝오버, 툴팁

[overlays.tsv](overlays.tsv)에는 같은 창 크기에서 실제로 열고 닫을 수 있는 문서 예제 19건이 있다. [측정 코드](overlays.mjs)는 항상 열린 설명 그림, 가상 요소만 있는 툴팁, 모바일 탭 전용 툴팁을 제외한다.

1. 대화상자와 팝오버는 버튼에 포커스를 주고 Enter로 연 뒤 900ms 후에 포커스가 내부에 있는지 확인했다. 툴팁은 마우스를 올리고 1,450ms 기다렸다.
2. 보이는 표면의 폭·높이와 요소 자체의 box-shadow 및 backdrop-filter 내 blur 유무를 기록했다. `triggerShift`는 열기 전후 버튼의 왼쪽과 위쪽 좌표 중 더 크게 달라진 값의 절댓값이다. 단위는 CSS px이다. 애니메이션 중간 지점이나 배경 전체의 이동은 측정하지 않았다.
3. Esc를 한 번 누르고 850ms 뒤 표면이 닫혔는지와 포커스가 버튼에 있는지를 독립적으로 확인했다. 버튼에 포커스가 계속 남아 있으면 `focusOnTrigger`가 1이다. 툴팁의 두 포커스 열은 측정 대상에서 제외했다.

각 행은 특정 문서 예제의 한 가지 시나리오다. 라이브러리의 모든 옵션이나 표준 준수 여부를 평가하지 않는다. 특히 본문이 짧은 예제와 폼이 있는 예제의 높이를 직접 비교할 때는 내용을 함께 본다.

### 다시 측정하기

저장소 루트에서 문서를 빌드한 뒤 Chromium이 설치된 Playwright 환경에서 실행한다. 공식 예제의 선택자가 달라지면 [버튼 측정 코드](buttons.mjs)의 대상을 확인한다. 갤러리 명령은 기존 분류 목록을 읽어 새 수치를 표준 출력에 쓴다.

```sh
pnpm --filter iu build
pnpm --dir apps/docs build
cd research/ui-references/evidence
node iu.mjs
node buttons.mjs
node controls.mjs
node overlays.mjs
python3 gallery.py > /tmp/iu-gallery.tsv
```

`node buttons.mjs --frames`와 `node controls.mjs --frames`는 같은 측정을 하면서 버튼의 기본·호버·누름, 체크박스와 스위치의 꺼짐·켜짐 상태를 로컬 `../dist/frames/`에 추가로 기록한다. 상태마다 같은 위치를 잘라 크기와 위치 차이를 유지한다. 결과는 정지 화면이다. 이 폴더는 Git에 넣지 않는다.

## 화면 목록의 범위

[previews.tsv](previews.tsv)는 로컬 비교용 캡처의 목록이다. `width`와 `height`는 주변 여백을 포함한 PNG 전체 크기다. 컨트롤 자체의 실측은 [buttons.tsv](buttons.tsv)와 [controls.tsv](controls.tsv)를 사용한다.

- iu 화면 135장과 외부 21개 문서·데모 출처의 화면 319장이 있다. 135개 이름 각각에 iu와 외부 예제가 모두 있다. Portal과 VisuallyHidden은 고유한 시각적 결과가 없어 문서와 코드로 비교한다. Icon·AvatarGroup·RadioGroup·ChatMessageMetadata는 함께 제공되는 예제에서 해당 부분을 확인했다.
- `example`은 Chromium에서 렌더링한 문서 예제의 일부다. 구성요소를 알아볼 수 있도록 일부 예제는 선택 목록, 대화상자, 툴팁 등을 연 뒤 촬영했다. 코드나 문서 탐색은 잘라 내고, 겹쳐지는 화면에서는 관련 없는 배경 문서가 보이지 않게 한 경우가 있다. 화면 비율과 예제 문구, 확대 전 표시 배율은 출처마다 다르다.
- `fixture` 7건은 Image·ImageCropper·ImageViewer 데모에 [iu의 샘플 그림](../../../apps/docs/src/pages/examples/ImageCropper.tsx)을 입력한 결과다. 네트워크에서 원본 사진을 받지 않고 브라우저 안에서 이미지 요청에 같은 그림으로 응답했다. 그림이 같아도 확대 도구와 자르기 영역이 다르게 보이는 이유를 비교할 수 있다. `fallback`은 SEED의 이미지 대체 표식이다.
- `rest`·`hover`·`press` 36장과 `off`·`on` 40장은 실측 표의 상태 비교에만 사용한다. 다른 문서 화면과 합해서 530장이다. 그림의 크기는 브라우저 100% 배율에서 CSS 픽셀과 같은 수치로 표시한다. 포인터, 포커스 테두리, 배경색 등 실제 예제의 차이가 남아 있다.

원본 출처를 확인할 수 있도록 링크를 함께 표기했다. 스크린샷은 로컬 비교본에만 포함하고 저장소에는 수치와 출처를 남겼다.

## 같은 출처에서 두 역할 비교하기

[비교 노트](pairs.tsv)는 디자인을 검토할 때 서로 헷갈리거나 한 화면에 함께 놓기 쉬운 두 컴포넌트를 13쌍으로 묶는다. 각 쌍에서 [화면 목록](previews.tsv)의 두 이름에 모두 `example`이 있는 출처를 모두 골랐다. iu 13행과 외부 44행이다. 한 출처가 여러 쌍에 나올 수 있다. 예를 들어 shadcn/ui는 Table과 DataTable 양쪽에 등장한 유일한 외부 출처다. 이런 한 곳의 관찰을 여러 시스템의 공통점으로 해석하기는 어렵다.

- 비교 도구에서 각 행의 두 화면은 같은 배율을 쓴다. 좌우 칸의 폭과 높이 제한에 둘 다 들어가는 가장 큰 배율을 고르며 원본보다 확대하지 않는다. 행마다 배율이 달라질 수 있다. 표에 적은 수치는 [버튼](buttons.tsv)과 [컨트롤](controls.tsv)의 CSS px 실측값이다.
- [미리보기 범위](../reader/viewports.tsv)는 문서 여백이 많거나 여러 부분으로 이루어진 예제에서 비교할 영역을 잡는다. 좌측 상단 기준 x·y, 너비와 높이를 원본 픽셀로 지정했다. 예를 들어 SEED의 탭은 상단의 전환 부분을 보여 준다. 확대하면 패널 본문까지 포함한 전체 캡처를 볼 수 있다.
- 한 행에서도 두 문서의 용도, 문구, 테마 설정, 열림 상태는 다를 수 있다. Mantine Chip처럼 연관된 동작을 보여 주는 자료는 보조로 표시한다. 각 노트의 마지막 열은 iu에서 시험할 가설이다.
