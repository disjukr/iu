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

### 다시 측정하기

저장소 루트에서 문서를 빌드한 뒤 Chromium이 설치된 Playwright 환경에서 실행한다. 공식 예제의 선택자가 달라지면 [버튼 측정 코드](buttons.mjs)의 대상을 확인한다. 갤러리 명령은 기존 분류 목록을 읽어 새 수치를 표준 출력에 쓴다.

```sh
pnpm --filter iu build
pnpm --dir apps/docs build
cd research/ui-references/evidence
node iu.mjs
node buttons.mjs
python3 gallery.py > /tmp/iu-gallery.tsv
```
