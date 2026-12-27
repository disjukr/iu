# Rieul 화면 조사와 iu 예제

2026-12-26 · 로컬 `rieul.app`의 `9d91158d4d45213c5bb1f7d047a40a5da2e4c20e` 기준

기기별로 연결을 관리하고 **같은 작업창에 여러 기기의 탭을 섞어 쓰는 구조**다. 기기를 펼치는 동작은 현재 작업을 바꾸지 않는다. 선택한 도구가 포커스가 있는 창에 열린다. 작업 중인 편집기나 터미널은 다른 탭을 보는 동안에도 남는다.

[실제 리을 앱에 iu를 적용할 범위와 검증 결과](./adoption.md)

## 예제 열기

저장소 루트에서 `pnpm --filter @iu/docs dev`를 실행하고 문서의 **Rieul workspace**를 연다. `#/rieul`에는 실행 가능한 예제와 화면 검색이 있다. `pnpm review`를 실행하면 `dist/review/rieul.html`을 오프라인에서 바로 열 수 있다. 문서까지 함께 보려면 같은 폴더의 `iu.html`을 연다.

- `rieul.html#/studio`에서 그림, 편집기, 터미널을 나란히 시험한다.
- `rieul.html#/split`에서는 서로 다른 기기의 탭을 한곳으로 합칠 수 있다.
- `rieul.html#/floating`에서는 떠 있는 그림을 움직이고 크기를 바꾼 뒤 탭 사이에 다시 넣는다.
- `rieul.html#/workbench`는 탭이 없는 작업창이다. 사이드바의 유리는 그대로 두고 작업창 안쪽으로 만화경이 선명하게 보인다.
- `rieul.html#/detached`에서는 모든 탭이 창 하나에 떠 있다. 여섯 점 손잡이를 배경으로 끌거나 **Dock pane**을 고르면 다시 붙는다.
- `rieul.html#/files`에서 주소 표시줄의 빈 곳을 누르면 현재 경로가 선택된다. 경로를 입력하고 Enter를 누르면 예제의 폴더나 파일이 열린다. Esc를 누르거나 다른 곳을 클릭하면 취소된다. `~/Projects/Field notes`, `../Contact sheets`, `rieul://trash` 등을 시험할 수 있다.
- 파일 행의 어느 칸에서든 우클릭하면 그 파일의 메뉴가 열린다. 키보드에서는 파일명에 포커스를 두고 Shift+F10을 누른다. 터치 화면에서는 파일을 길게 누른다. 한 번 누르면 항목을 선택하고 두 번 누르거나 Enter를 누르면 연다. 속성 패널은 컨텍스트 메뉴에서 Properties를 선택하면 열린다. Esc로 닫으면 파일명에 포커스가 돌아온다. 목록 빈 곳에서는 홈·루트·휴지통을 고를 수 있다.
- 이름 바꾸기나 변경 취소 확인창에서 흐린 배경을 누르면 파일명과 편집 내용은 그대로 남는다.

작은 화면에서는 좌우로 쓸어 머신 목록과 워크벤치 사이를 이동한다. 밝은 테마와 어두운 테마는 시스템 설정을 따른다. 각 예제를 열면 독립된 작업 공간이 새로 생긴다. 예제 안에서 저장한 값은 해당 작업 공간의 메모리에만 남는다.

### 한 줄 높이

파일 탐색기의 주소 표시줄, 검색, 열 제목, 파일, 상태 표시줄은 [iu의 컴팩트 높이](../../packages/iu/README.md#density)를 사용한다. 경로를 직접 편집해도 목록은 같은 위치에 남는다. 파일 행은 직각이며, 선택하거나 마우스를 올리면 배경만 바뀐다.

탭, 도구 막대, 트리와 표의 한 줄도 컴팩트 높이를 따른다. 기기 정보와 앱 목록은 보통 높이를 쓴다. 마우스 환경에서는 컴팩트 28px와 보통 40px, 터치 환경에서는 각각 40px와 44px다.

### 화면 모음 만들기

`pnpm --filter @iu/docs exec playwright install chromium`으로 Chromium을 설치한 뒤 `pnpm review:screens`를 실행한다. [캡처 스크립트](build.mjs)가 오프라인 예제에서 1280×820과 390×844, 밝은 테마와 어두운 테마를 조합해 각 화면을 네 번 찍는다. 결과는 `dist/review/rieul-screens.html`에 모인다. 한글이나 영문으로 검색한 뒤 화면을 누르면 같은 폴더의 `rieul.html`에서 해당 예제가 새 탭으로 열린다.

### 화면 색인

[화면 목록](../../apps/docs/src/rieul/screens.ts)의 42개 시작 상태다. 아래 이름을 `rieul.html#/` 뒤에 붙인다. 목록과 상세, 대화상자, 복구 상태도 각각 직접 열 수 있다.

| 영역 | 시작 상태 | 구현 |
| --- | --- | --- |
| 작업창 | `files`, `split`, `studio`, `floating`, `detached`, `workbench` | [workspace.ts](../../apps/docs/src/rieul/workspace.ts), [main.tsx](../../apps/docs/src/rieul/main.tsx) |
| 기기·연결 | `empty`, `machine`, `pair`, `native`, `expired`, `offline`, `missing`, `legacy` | [Rail.tsx](../../apps/docs/src/rieul/Rail.tsx), [Machines.tsx](../../apps/docs/src/rieul/Machines.tsx), [ToolPanel.tsx](../../apps/docs/src/rieul/ToolPanel.tsx) |
| 데몬·관리 | `daemon`, `appearance`, `updates`, `old-version`, `cluster`, `join`, `clients`, `client`, `rpc` | [Daemon.tsx](../../apps/docs/src/rieul/Daemon.tsx), [capabilities.ts](../../apps/docs/src/rieul/capabilities.ts) |
| 화면 공유 | `displays`, `screen`, `quality` | [Screen.tsx](../../apps/docs/src/rieul/Screen.tsx) |
| 파일·뷰어 | `trash`, `rename`, `image`, `markdown`, `editor`, `pdf`, `hex`, `large` | [Files.tsx](../../apps/docs/src/rieul/Files.tsx), [Viewer.tsx](../../apps/docs/src/rieul/Viewer.tsx) |
| 앱·실행 | `apps`, `add-app`, `execute` | [Applications.tsx](../../apps/docs/src/rieul/Applications.tsx) |
| 터미널 | `terminal` | [Applications.tsx](../../apps/docs/src/rieul/Applications.tsx) |
| 프로세스·창 | `processes`, `process`, `windows`, `window` | [System.tsx](../../apps/docs/src/rieul/System.tsx) |

등록, 승인, 화면 공유, 업데이트, 앱 실행과 터미널 응답은 예시 데이터로 재현한다. 주소를 입력해도 외부 기기에 접속하지 않는다. `native`는 데몬 쪽 창을 브라우저에서 재구성했다. PDF는 인쇄 안내서 두 쪽을 조판한 예시이며, 바이너리와 큰 파일은 일부 샘플 바이트만 보여 준다. 로고, 기능 이름, 만화경 배경 렌더러와 셰이더의 출처는 [Rieul 라이선스](../../apps/docs/src/rieul/rieul.LICENSE.txt)에 적었다.

## 조사 범위

원본의 `web/src/state/workbench.ts`에서 도구, 하위 페이지와 탭별 상태를 찾고 `web/src/view`의 렌더링 분기, `web/tests/ui`의 기능 테스트와 대조했다. 임시 복사본에서 브라우저에 새 프로필을 만들고 예제 데이터로 기기 등록, 공유 작업창, 도구별 화면을 열었다. 데스크톱은 1280×820, 휴대폰은 390×844로 비교했다. 실제 기기 연결은 사용하지 않았다. 네이티브 창과 모의 데이터에서 열 수 없는 하위 화면은 소스와 테스트에서 확인했다.

아래 경로는 원본 저장소 기준이다. `view/`는 `web/src/view/`, `tool/`은 `web/src/view/workbench/tool/`을 가리킨다. 가운데 열은 원본에서 확인한 항목이다. 오른쪽 열에서 `Row`, `Facts`, `Bar`, `Blank`는 [예제에서 조합한 요소](../../apps/docs/src/rieul/ui.tsx)다.

| 영역 | 원본 구현과 확인할 동작 | 예제에서 사용한 요소 |
| --- | --- | --- |
| 기기 목록 | `view/top-bar`의 기기 펼치기, 순서, 연결 상태, 아이콘으로 접기, 도구별 추가 메뉴 | Button, MenuButton, StatusDot |
| 등록·설정·삭제 | `view/machine-panel`의 첫 등록, 이름·주소 수정, 연결 재시도, 삭제 시 영향 범위 | Dialog, TextField, AlertDialog |
| 페어링 | `machine-panel/machine-modal.tsx`의 두 자리 확인, 여섯 자리 입력, 만료·재시도·건너뛰기 | PinInput, Dialog, Button |
| 데몬 쪽 창 | `daemon/gui/src/view.rs`와 `controller.rs`의 정보, 요청한 클라이언트 확인, 코드 선택, URL과 QR, 남은 시간 | QRCode, CopyButton, DataList |
| 작업창 | `view/workbench/pane-layout`의 기기별 탭, 복제·닫기·이동, 가로·세로 분할, 경계 조절, 터미널 분리와 종료 구분 | DockLayout, MenuButton |
| 배경 | `view/workbench/wallpaper.tsx`의 만화경과 `backdrop.css`의 유리판. 고정 탭이 없으면 떠 있는 창 뒤까지 배경이 드러난다. | [배경 렌더러](../../apps/docs/src/rieul/wallpaper.tsx), [유리 레이어](../../apps/docs/src/rieul/backdrop.css) |
| 작은 화면 | `view/index.tsx`, `workbench/index.tsx`의 기기 목록과 작업창 왕복, 좁아져도 접근할 수 있는 분할 메뉴 | Button, DockLayout, Dialog |
| Daemon | `tool/daemon/index.tsx`의 연결 상태, 버전, OS, 인스턴스와 시간, 관리 도구 진입 | Facts, Timer, StatusDot, CopyButton |
| 외형 | `appearance-editor.tsx`의 공유 이름, 아이콘, 사진, 적용과 취소 | Dialog, TextField, FileUpload |
| 업데이트 | `updates.tsx`의 설치 버전, 업데이트 가능 여부, 확인·진행·오류, 이전 프로토콜 경로 | Progress, Checkbox, Alert |
| 클러스터 | `cluster.tsx`, `cluster-topology.tsx`의 생성·참여, 주 기기와 복제본, 역할 이전·탈퇴 | TreeView, Dialog, AlertDialog |
| 클라이언트 | `daemon/index.tsx`의 요약, 전체 목록, 직접 연결과 클러스터 승인, 상세와 실행 중인 터미널, 접근 해제 | Row, Facts, Button |
| RPC | `rpc-support.tsx`의 전체 지원률, 12개 분류, 분류별 지원·미지원과 알려지지 않은 항목 | Progress, Table, Accordion |
| Screen | `tool/desktop`의 모니터 배치, 화면 선택, 제어 시작·해제, 크기·화질·입력 소스와 재연결 | Bar, Select, NumberField, Button |
| Files | `tool/files/navbar`, `content/directory`의 루트·홈, 상위 폴더, 경로 입력, 정렬·선택, 속성, 이름 바꾸기 | Input, Table, ContextMenu, Drawer, TextField |
| 휴지통 | `files/content/trash`의 삭제 시각·원래 위치와 읽기 전용 상태 | Table, Blank |
| 뷰어 | `files/content/file-viewer`의 큰 파일 확인, 텍스트 편집·저장, Markdown, 이미지, PDF, 16진수, 실행, 보기 전환과 크기 | Markdown, Textarea, MenuButton, Button |
| Apps | `tool/apps`의 앱 필터, 시스템·사용자 앱, 실행 경로·파일 확장자·인수 설정, 제거 | SearchField, TextField, Checkbox, AlertDialog |
| Execute | `tool/execute.tsx` 및 파일 뷰어의 실행 탭과 인수, 로딩·완료·오류 | Progress, StatusDot, Button |
| Terminal | `tool/terminal`의 셸 선택, 입력과 출력, 세션 재접속·분리·닫기, 종료 메시지 | MenuButton, Input, Dialog |
| Processes | `tool/processes`의 정렬된 목록, PID별 정보, 하위 트리, 리소스·소켓·모듈, 관련 파일로 이동, 종료 확인 | Table, TreeView, Tabs, Facts, AlertDialog |
| Windows | `tool/windows`의 창 목록, 포커스·최소화·표시 상태, 좌표·크기, 소유 프로세스로 이동 | Table, Facts, StatusDot, Button |
| 복구 | `tool/index.tsx`, `pane-layout/tab-item.tsx`의 연결 대기, 재시도, 미페어링, 제거된 기기와 종전 Agent 탭 | Spinner, Blank, Button |

현재 도구 목록은 Daemon, Screen, Files, Apps, Terminal, Execute, Processes, Windows다. 마지막 세 도구는 파일·앱 또는 데몬 관리 화면에서 진입한다. 보존된 Agent 탭은 지원 중단 안내만 표시한다. 셸 도구나 RPC 자체를 실행하는 기능은 화면 예제의 범위에서 제외했다.

## 공용 컴포넌트 판단

| 결정 | 항목 | 이유 |
| --- | --- | --- |
| 추가 완료 | [DockLayout](../../packages/iu/src/DockLayout.tsx) | 기기와 도구가 섞인 작업창의 탭 순서, 활성 탭, 분할 방향·비율과 포커스를 함께 관리한다. 탭과 창 전체를 가운데로 옮겨 합치거나 가장자리에 놓아 나눈다. 내용은 탭 키에 따라 유지한다. |
| 추가 완료 | [StatusDot](../../apps/docs/src/pages/examples/StatusDot.tsx) | 기기 행, 화면 공유, 세션에서 연결 상태를 작게 표시한다. 색을 보지 못해도 상태명이 전달돼야 한다. |
| 확장 완료 | [ContextMenu](../../packages/iu/src/Menus.tsx) | `anchor`에 파일명 버튼과 클릭 좌표를 주면 표 구조를 유지하면서 한 메뉴를 모든 행에 쓸 수 있다. 좌표를 생략하면 버튼 곁에 열린다. |
| 확장 완료 | MenuButton | 기기, 탭과 각 항목의 더 보기 버튼을 아이콘만으로 표시해도 기존 포커스 복귀, 방향키, Escape를 공유한다. |
| 확장 완료 | Splitter의 `flush` 옵션 | 작업창은 안쪽 여백과 바깥 테두리를 상위 화면에서 정한다. 드래그, 터치 및 키보드 이동은 동일하다. |
| 수정 완료 | Tabs, SegmentedControl, ToggleGroup | 배열을 화면 상태에 따라 매번 새로 만들어도 같은 값의 선택을 유지한다. |
| 다음 후보 | TreeGrid | 프로세스 트리에 CPU·메모리·상태 열을 정렬한 채 펼치고 싶을 때 유용하다. 정렬과 필터가 부모·자식 관계에 미치는 규칙을 먼저 정한다. |
| 다음 후보 | HexView | 오프셋, 16진수와 ASCII 선택을 연동하는 읽기 전용 뷰어. 큰 파일을 구간별로 읽는 API와 키보드 이동 규칙이 필요하다. 현재는 [뷰어 안에](../../apps/docs/src/rieul/Viewer.tsx) 작게 구현했다. |
| 앱에 유지 | 원격 화면·셸·실행기·문서 렌더러 | 디스플레이 좌표, 입력 전달, 프로세스 수명과 파일 형식은 호스트의 책임이다. 공통 도구 모음과 상태 표시는 iu에서 조합한다. |

## DockLayout을 시험하는 순서

1. **붙이기와 순서 변경**  `studio`에서 편집기에 한 줄 입력한다. 탭을 다른 탭 사이에 놓으면 표시한 위치에 들어간다. 다른 pane의 가운데에 놓으면 그쪽 그룹의 활성 탭이 된다. 여섯 점 손잡이와 탭 옆 빈 영역을 끌면 탭 전체를 같은 순서로 옮긴다.
2. **분할과 조절**  탭을 pane의 위·아래·왼쪽·오른쪽 끝에 놓으면 강조된 영역만큼 나뉜다. 분할선을 당기거나 방향키로 조절할 수 있다. 두 번 클릭하면 반으로 돌아간다. 마지막 탭을 옮긴 빈 그룹과 불필요한 분할선은 사라진다.
3. **분리와 복귀**  탭이나 그룹을 자기 pane 가운데에 놓으면 작업 공간 안에 창이 뜬다. 네 방향 화살표로 옮기고 오른쪽 아래 모서리로 크기를 조절한다. 여섯 점을 다른 pane으로 끌거나 **Dock pane**을 고르면 다시 붙는다. 모든 탭을 분리하거나 닫으면 작업창 바탕과 탭 막대가 사라지고 배경이 드러난다. 배경 어디에나 탭이나 창을 놓아 다시 붙일 수 있다. 탭이 여러 개인 창에서 **Dock tab**을 고르면 선택한 탭만 붙는다.
4. **초안과 세션**  `editor`에서 오른쪽 분할 버튼으로 같은 문서를 두 곳에 연다. 수정·저장 상태가 양쪽에서 동시에 바뀐다. 초안의 마지막 보기를 닫을 때만 변경 폐기를 확인한다. 터미널의 **Detach**는 세션을 유지하며 **End session**은 세션을 종료한다. 이는 탭 배치와 별도의 상태다.
5. **키보드와 터치**  방향키와 Home·End로 탭을 고르고 Shift와 좌우 방향키로 순서를 바꾼다. Delete는 닫기 요청, Esc는 드래그 취소다. 손잡이를 누르거나 탭을 우클릭하면 이동·분할 메뉴가 열린다. 키보드에서는 Shift+F10을 누른다. 작은 화면에서 탭이 넘치면 가로로 쓸거나 아래쪽 화살표 메뉴에서 고른다. 세로 방향으로 끌기 시작하면 다른 pane으로 옮길 수 있다.

[배치 상태](../../packages/iu/src/dock.ts)는 분할 트리, 그룹별 탭 순서·활성 탭, 포커스와 떠 있는 창의 위치를 담는다. [렌더러](../../packages/iu/src/DockLayout.tsx)는 열린 탭의 본문을 탭 ID별로 한 번씩 유지한다. 앱이 기기, 문서 내용, 셸 세션, 닫기 확인을 소유한다. 작은 화면에서 `stacked`는 저장된 분할 방향을 유지하며 위아래로 표시한다. 새 창 분리는 기본적으로 꺼지고 기존 창은 계속 조작할 수 있다. 배치를 저장하는 앱은 복원 전 `isDockState`로 구조를 검사하고 문서 ID와 대조할 수 있다. [라이브러리 사용 예](../../packages/iu/README.md#docked-workspaces)와 [브라우저 테스트](../../apps/docs/tests/dock.test.mjs)에 코드가 있다.

### 추가로 확인한 패턴

- [VS Code의 편집기 그룹](https://code.visualstudio.com/docs/editing/getting-started/userinterface)과 [IntelliJ IDEA의 화면 분할](https://www.jetbrains.com/help/idea/using-code-editor.html)에서 개별 탭과 그룹을 옮기는 방식, 같은 문서를 나눠 보는 동작과 재결합을 비교했다. iu에서는 탭과 그룹이 같은 드롭 영역과 배치 규칙을 쓴다.
- [Dockview의 플로팅 그룹](https://dockview.dev/docs/core/groups/floatingGroups/)은 드래그 손잡이와 이동 가능한 범위를 분리한다. iu에서는 떠 있는 창 하나가 한 탭 그룹을 담는다. 창의 경계는 작업 공간 안에 유지하며, 추가 분할은 바닥에 붙인 pane에서 한다.
- [WAI-ARIA 탭 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)과 [창 분할선 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)을 참고해 활성 탭과 본문 연결, 닫은 뒤 포커스, 분할 비율과 방향키 조작을 점검했다.
- [React Spectrum의 StatusLight](https://react-spectrum.adobe.com/StatusLight)는 의미에 맞는 색과 이름을 함께 쓴다. iu의 `StatusDot`은 색 점만 보일 때도 접근 가능한 이름을 요구한다. 상태가 중요한 화면에는 `showLabel`을 쓴다.
