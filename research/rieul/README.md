# Rieul 화면 조사

2026-12-26 · 로컬 `rieul.app`의 `9d91158d4d45213c5bb1f7d047a40a5da2e4c20e` 기준

기기별로 연결을 관리하고 **같은 작업창에 여러 기기의 탭을 섞어 쓰는 구조**다. 기기를 펼치는 동작은 현재 작업을 바꾸지 않는다. 선택한 도구가 포커스가 있는 창에 열린다. 작업 중인 편집기나 터미널은 다른 탭을 보는 동안에도 남는다.

## 조사 범위

원본의 `web/src/state/workbench.ts`에서 도구, 하위 페이지와 탭별 상태를 찾고 `web/src/view`의 렌더링 분기, `web/tests/ui`의 기능 테스트와 대조했다. 임시 복사본에서 브라우저에 새 프로필을 만들고 예제 데이터로 기기 등록, 공유 작업창, 도구별 화면을 열었다. 데스크톱은 1280×820, 휴대폰은 390×844로 비교했다. 실제 기기 연결은 사용하지 않았다. 네이티브 창과 모의 데이터에서 열 수 없는 하위 화면은 소스와 테스트에서 확인했다.

아래 경로는 원본 저장소 기준이다. `tool/`은 `web/src/view/workbench/tool/`을 가리킨다.

| 영역 | 원본 구현과 확인할 동작 | iu에서 쓸 요소 |
| --- | --- | --- |
| 기기 목록 | `view/top-bar`의 기기 펼치기, 순서, 연결 상태, 아이콘으로 접기, 도구별 추가 메뉴 | Button, MenuButton, StatusDot |
| 등록·설정·삭제 | `view/machine-panel`의 첫 등록, 이름·주소 수정, 연결 재시도, 삭제 시 영향 범위 | Dialog, TextField, AlertDialog |
| 페어링 | `machine-panel/machine-modal.tsx`의 두 자리 확인, 여섯 자리 입력, 만료·재시도·건너뛰기 | PinInput, Timer, Button |
| 데몬 쪽 창 | `daemon/gui/src/view.rs`와 `controller.rs`의 정보, 요청한 클라이언트 확인, 코드 선택, URL과 QR, 남은 시간 | QRCode, CopyButton, DataList |
| 작업창 | `view/workbench/pane-layout`의 기기별 탭, 복제·닫기·이동, 가로·세로 분할, 경계 조절, 터미널 분리와 종료 구분 | TabStrip, Splitter, MenuButton |
| 작은 화면 | `view/index.tsx`, `workbench/index.tsx`의 기기 목록과 작업창 왕복, 좁아져도 접근할 수 있는 분할 메뉴 | Button, Splitter, Dialog |
| Daemon | `tool/daemon/index.tsx`의 연결 상태, 버전, OS, 인스턴스와 시간, 관리 도구 진입 | DataList, StatusDot, CopyButton |
| 외형 | `appearance-editor.tsx`의 공유 이름, 아이콘, 사진, 적용과 취소 | Dialog, TextField, FileUpload |
| 업데이트 | `updates.tsx`의 설치 버전, 업데이트 가능 여부, 확인·진행·오류, 이전 프로토콜 경로 | Progress, Checkbox, Alert |
| 클러스터 | `cluster.tsx`, `cluster-topology.tsx`의 생성·참여, 주 기기와 복제본, 역할 이전·탈퇴 | TreeView, Dialog, AlertDialog |
| 클라이언트 | `daemon/index.tsx`의 요약, 전체 목록, 직접 연결과 클러스터 승인, 상세와 실행 중인 터미널, 접근 해제 | List, DataList, Button |
| RPC | `rpc-support.tsx`의 전체 지원률, 12개 분류, 분류별 지원·미지원과 알려지지 않은 항목 | Progress, Table, Disclosure |
| Screen | `tool/desktop`의 모니터 배치, 화면 선택, 제어 시작·해제, 크기·화질·입력 소스와 재연결 | Toolbar, Select, NumberField, Button |
| Files | `tool/files/navbar`, `content/directory`의 루트·홈, 상위 폴더, 경로, 정렬·선택, 속성, 이름 바꾸기 | Table, Splitter, MenuButton, Editable |
| 휴지통 | `files/content/trash`의 삭제 시각·원래 위치와 읽기 전용 상태 | Table, EmptyState |
| 뷰어 | `files/content/file-viewer`의 큰 파일 확인, 텍스트 편집·저장, Markdown, 이미지, PDF, 16진수, 실행, 보기 전환과 크기 | Markdown, Textarea, Image, Toolbar, Select |
| Apps | `tool/apps`의 앱 필터, 시스템·사용자 앱, 실행 경로·파일 확장자·인수 설정, 제거 | SearchField, TextField, Checkbox, Dialog |
| Execute | `tool/execute.tsx` 및 파일 뷰어의 실행 탭과 인수, 로딩·완료·오류 | Progress, StatusDot, Button |
| Terminal | `tool/terminal`의 셸 선택, 입력과 출력, 세션 재접속·분리·닫기, 종료 메시지 | MenuButton, Input, Dialog |
| Processes | `tool/processes`의 정렬된 목록, PID별 정보, 하위 트리, 리소스·소켓·모듈, 관련 파일로 이동, 종료 확인 | Table, TreeView, DataList, AlertDialog |
| Windows | `tool/windows`의 창 목록, 포커스·최소화·표시 상태, 좌표·크기, 소유 프로세스로 이동 | Table, DataList, Button |
| 복구 | `tool/index.tsx`, `pane-layout/tab-item.tsx`의 연결 대기, 재시도, 미페어링, 제거된 기기와 종전 Agent 탭 | StatusDot, EmptyState, Button |

현재 도구 목록은 Daemon, Screen, Files, Apps, Terminal, Execute, Processes, Windows다. 마지막 세 도구는 파일·앱 또는 데몬 관리 화면에서 진입한다. 보존된 Agent 탭은 지원 중단 안내만 표시한다. 셸 도구나 RPC 자체를 실행하는 기능은 화면 예제의 범위에서 제외했다.

## 공용 컴포넌트 판단

| 우선순위 | 항목 | 이유 |
| --- | --- | --- |
| 추가 | TabStrip | 파일, 셸, 원격 화면이 같은 줄에 공존한다. 한 줄 가로 스크롤, 닫기와 순서 변경, 미저장 표시가 필요하다. 패널은 호출자가 관리해 탭 전환과 내용 수명을 분리한다. |
| 추가 | StatusDot | 기기 행, 탭, 세션에서 연결 상태를 작게 표시한다. 색을 보지 못해도 상태명이 전달돼야 한다. |
| 확장 | MenuButton | 기기, 탭과 각 항목의 더 보기 버튼을 아이콘만으로 표시해도 기존 포커스 복귀, 방향키, Escape를 공유한다. |
| 확장 | Splitter | 작업창과 파일 정보 영역은 안쪽 여백과 바깥 테두리를 상위 화면에서 정한다. 드래그, 터치 및 키보드 이동은 동일하다. |
| 다음 후보 | TreeGrid | 프로세스 트리에 CPU·메모리·상태 열을 정렬한 채 펼치고 싶을 때 유용하다. 정렬과 필터가 부모·자식 관계에 미치는 규칙을 먼저 정한다. |
| 다음 후보 | HexView | 오프셋, 16진수와 ASCII 선택을 연동하는 읽기 전용 뷰어. 큰 파일을 구간별로 읽는 API와 키보드 이동 규칙이 필요하다. |
| 다음 후보 | DockLayout | 분할 트리, 창 간 이동, 레이아웃 저장·복구를 편집기 등 두 번째 앱에서도 검증한 뒤 공통 상태 모델을 정한다. |
| 앱에 유지 | 원격 화면·셸·실행기·문서 렌더러 | 디스플레이 좌표, 입력 전달, 프로세스 수명과 파일 형식은 호스트의 책임이다. 공통 도구 모음과 상태 표시는 iu에서 조합한다. |
