# 사용 근거와 집계 방식

2026-12-26에 웹·데스크톱 공개 앱 16개에서 UI를 사용하는 방식을 조사했다. 가계부, 청구서, 설문, 전자 서명, 문서, 화이트보드, 개발 도구, 커뮤니케이션, 분석 화면 등이 포함된다. [조사 대상과 커밋](apps.tsv)에 앱별 경로와 리비전을 고정했다. 여기에는 집계치와 원본 위치만 담았다.

## 수치를 읽는 법

- [use.tsv](use.tsv)의 `apps`는 해당 이름을 한 번이라도 사용한 앱 수, `files`는 서로 다른 파일 수, `uses`는 JSX 여는 태그 또는 단일 태그 수다. 우측 열은 저장소별 **파일 수**다. 예를 들어 한 파일의 목록에서 버튼 하나를 200번 반복 렌더링해도 소스에 한 번 선언하면 1건이다.
- [sizes.tsv](sizes.tsv)는 앱마다 집계에 들어온 JSX 파일과 파싱 실패 파일 수를 보여 준다. 앱 규모가 다르므로 도입 범위는 앱 수로 먼저 비교한다. 파일 수는 한 앱 안에서 얼마나 넓게 퍼져 있는지 볼 때 유용하다.
- [examples.tsv](examples.tsv)는 앱·태그별로 수집 순서상 첫 사용처를 정확한 커밋과 줄 번호로 연결한다. 모범 사례 순위와는 관계가 없다. [imports.tsv](imports.tsv)는 직접 가져온 모듈과 명시적으로 제외한 이름 충돌을 남긴다. `(local)`에는 파일 내 선언과 직접 import를 찾지 못한 이름이 섞인다.
- [props.tsv](props.tsv)는 두 앱 이상에서 확인된 속성을 기록한다. 속성 하나마다 그 이름을 사용한 앱 수와 태그 수가 있다. `disabled={false}`도 명시 1회다. 객체 전개는 `{...}` 1회로 세고 내부 값은 추측하지 않는다. 한 태그에 여러 속성이 있어 합계가 100%를 넘을 수 있다.
- [button-options.tsv](button-options.tsv)는 Button의 variant, size, type을 나눠 센다. 고정된 문자열 외에는 `(expression)`에 넣었고 생략한 기본값은 추론하지 않았다. 값이 같은 경우에도 제품마다 색, 높이, 의미가 다를 수 있다.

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
