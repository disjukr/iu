# 리을 앱의 iu 적용 범위

리을 앱의 첫 적용 범위는 사이드바와 워크벤치다. `@rieul/web`에서 `iu@0.1.0`을 사용한다. 아래의 RPC 버튼 실험은 도입 전 별도 사본에서 진행했으며 실제 앱의 RPC 화면은 그대로 유지했다.

## 사이드바와 워크벤치

- 사이드바 접기, 머신 추가, 머신 선택, 연결 상태, 더보기, 도구 실행에 iu Button을 사용한다. 펼친 머신과 포커스가 있는 머신에 유리 표면을 적용했다. 접힌 상태의 도구 팝업은 Portal로 열리므로 별도로 iu 글꼴과 높이 범위를 지정했다.
- 워크벤치는 iu `DockLayout`을 사용한다. 탭 이동과 순서 변경, 분할, 창 띄우기와 다시 붙이기, 크기 조절, 키보드 이동은 DockLayout이 처리한다. 리을은 탭별 머신 연결과 페이지 수명, 미저장 변경 확인, 터미널 세션 종료, 새 탭과 복제 명령을 관리한다.
- `web/src/state/workbench-dock.ts`에서 `rieul.workbench.v2`의 다중 분할과 DockLayout의 이진 분할을 변환한다. 떠 있는 창은 pane에 `bounds`로 위치와 크기를 저장한다. 기존 버전에서도 탭을 복구할 수 있도록 저장할 때는 배치 트리에 포함한다.
- `Float tab`은 탭 하나를 띄운다. `Float pane`은 여러 탭을 함께 띄운다. `Dock pane`을 선택하거나 다른 탭 줄에 끌어다 놓으면 다시 합쳐진다. 터미널의 `Detach`는 원격 세션을 실행 상태로 남기고 로컬 탭을 닫는다.
- 탭이 모두 떠 있거나 닫혀 있으면 작업창 뒤로 배경이 선명하게 보인다. 폭 272px 이하의 pane에서는 조작 버튼과 탭이 두 줄로 나뉜다. 폭 174px 이하에서 뒤로 가기 버튼이 있는 칸은 분할 복제 명령을 pane 메뉴로 제공한다.
- `theme.css`에서 reset 다음에 iu 스타일을 별도 CSS 레이어로 가져온다. 사이드바와 탭 줄에서 앱 글꼴을 상속하고 compact를 사용한다. 마우스 환경에서는 28px, 터치 환경에서는 40px다. `shared-workbench.spec.ts`에서 두 환경의 높이와 작업창 본문에 iu 변수가 상속되지 않는지 검사한다.

### 첫 화면의 파일 크기

리을 앱 `fc63383`과 적용 후의 프로덕션 빌드에서 머신 한 대를 펼친 상태로 Chromium을 열었다. 첫 도구 버튼이 보일 때까지 요청한 CSS와 JS 파일을 각각 gzip 레벨 6으로 압축해 더했다. 서버 전송량은 압축 설정과 캐시에 따라 달라진다.

| 종류 | 적용 전 | 적용 후 | 증가량 |
| --- | ---: | ---: | ---: |
| CSS | 25,686 B | 51,002 B | 25,316 B |
| JS | 212,530 B | 240,843 B | 28,313 B |

현재 iu 패키지는 스타일을 한 파일로 제공한다. CSS 전송량을 줄이려면 iu에서 구성 요소별 스타일을 배포할 수 있는지 검토한다.

## 실제 앱에서 먼저 반영한 변경

- `858a351`에서 Files의 Selection 패널을 제거했다. 두 화면이 같은 `EntryDetails`를 사용해 이름, 크기, 원본 머신, 상위 폴더, 종류, 경로, 수정 시각, 접근 권한은 모두 Properties에 남는다. 패널의 Open 버튼은 사라지고 더블클릭, Enter, 컨텍스트 메뉴로 열 수 있다. 선택하지 않았을 때 패널에 표시하던 현재 경로는 주소창에서 확인한다. 한 번 클릭하면 행만 선택한다.
- `fc63383`에서 모바일의 44px 머신 상단바를 제거했다. 여러 머신의 탭이 섞인 화면에서 뒤로 가기는 왼쪽 위 탭 줄에 한 번만 표시한다. 빈 작업창에서는 배경 위에 남는다. 버튼을 누르거나 오른쪽으로 쓸면 활성 탭에 해당하는 머신으로 돌아간다. 분할 창을 조작할 때 포커스가 바뀌지 않아야 한다.

1280px 화면에서 파일 목록 너비는 1278px였다. 390px 화면에서 뒤로 가기 버튼은 왼쪽 34px를 쓰고 탭 이동 손잡이는 38px에서 시작했다.

## 도입 전 RPC 버튼 실험

별도 작업 사본에서 `web/src/view/workbench/tool/daemon/rpc-support.tsx`의 View Sockets RPCs 버튼에 iu의 ghost 버튼을 썼다. 기존 `onOpenCategory`를 유지하고 기존 레이아웃 클래스와 iu의 `root`, `data-density="compact"`를 감싸는 요소에 배치했다. 앱의 Solid 2.0.4에서 타입 검사와 프로덕션 빌드가 통과했다.

| Chromium 측정 | 버튼 높이 | 글자 | 가로 넘침 |
| --- | --- | --- | --- |
| 기존 앱 | 28px | 12px system-ui | 없음 |
| iu 기본 글꼴 | 28px | 16px Inter Variable 계열 | 없음 |
| iu 영역에 font-family와 font-size를 inherit으로 설정 | 28px | 12px system-ui | 없음 |

1440px와 390px에서 Enter로 Sockets 상세를 열고 Back to RPC support로 돌아왔다. 390px는 좁은 뷰포트 검사다. 터치 환경의 compact 높이 40px는 별도 검증이 필요하다.

| 전체 빌드 산출물 | 기존 | iu 스타일과 버튼 추가 | 차이 |
| --- | ---: | ---: | ---: |
| CSS 원본 | 304,647 B | 499,672 B | +195,025 B |
| CSS gzip | 57,298 B | 85,339 B | +28,041 B |
| JS gzip | 3,775,858 B | 3,778,795 B | +2,937 B |

각 파일을 gzip 레벨 6으로 압축해 합산했다. 실제 첫 방문 전송량은 캐시를 비운 브라우저에서 따로 잰다. 공통 진입 CSS가 129,840 B에서 324,865 B로 커졌으므로 확대 전에 스타일을 화면 단위로 불러올 수 있는지 확인한다.

## 다음 적용 후보와 중단 기준

1. **RPC 버튼**에만 범위를 한정한다. 앱의 Zyzz 스타일과 기존 reset을 유지하고 iu 영역에 앱 글꼴과 테마를 전달한다. 밝은 테마와 어두운 테마에서 포커스, 긴 라벨, 비활성화, 글자 수직 정렬을 확인한다. 기존 유리 배경과 애니메이션이 중복되거나 주변 요소의 계산 스타일이 변하면 확대를 보류한다.
2. **일반 버튼과 입력**은 호출부별로 옮긴다. 기존 Button의 size, outline, tone, className을 대조한다. 위험 작업의 색과 비활성 조건을 유지한다. Apps와 모양 편집기의 입력은 ref, 오류 표시, 한글 조합 입력, Enter와 Escape 처리를 검증한다.
3. **정보 표시와 팝업**은 별도로 검토한다. PropertyList는 값에 링크나 복사 버튼이 들어갈 수 있어 단순 텍스트 행부터 비교한다. 메뉴는 우클릭 위치와 키보드 이동을 유지한다. 대화상자는 Portal, showModal, 닫기 금지 상태, 배경 클릭 예외, 포커스 복귀를 보존해야 한다. 닫는 동안 입력이 남는지, 종료 이벤트가 누락되거나 즉시 다시 열릴 때도 정상인지 확인한다.

`web/src`에서 UI 모듈을 직접 가져오는 파일 수는 button 20, floating-menu 6, dialog 5, property-list 4, breadcrumb 3, icon-button·field·resize-separator 각 2였다. badge, data-grid, tabs, surface, tooltip은 직접 가져오는 곳이 없어 일괄 교체에서 제외한다.

## 화면별로 유지할 동작

테스트 이름은 리을 앱의 `web/tests/ui/*.spec.ts` 기준이다.

| 화면 | 적용 경계 | 회귀 테스트 |
| --- | --- | --- |
| 머신 목록과 작업창 | 도구를 선택하면 포커스가 있는 pane에 새 탭이 열린다. 예제의 탭 재사용 정책을 가져오지 않는다. 머신별 Bunja 상태, `rieul.workbench.v2` 복원, 탭 DOM 수명, 분할과 드래그, 배경 투명 영역을 유지한다. 창 위치 복원과 다시 붙이기도 확인한다. | app, shared-workbench, machine-reorder, workbench, workbench-backdrop |
| Files | 주소창 편집, 선택, 이름 변경, 우클릭, Properties를 유지한다. 실제 앱은 좁아져도 열을 가로 스크롤로 제공한다. 예제처럼 열을 숨기지 않는다. 기존 21px 헤더와 25px 행은 주소창·푸터까지 함께 compact로 전환할 때 320~1280px에서 비교한다. | files-browser-activation, files-mobile, files-locations, file-resources |
| Daemon, Processes, Windows | 프로세스와 창 목록은 Daemon 안에 둔다. RPC 이동 버튼부터 적용하고 실시간 갱신과 명령 처리, 이미지 관리, 이름 편집은 유지한다. | rpc-support, processes, windows, daemon-name, daemon-images |
| 연결, 클러스터, 업데이트 | 읽기 전용 정보부터 검토한다. 페어링 복구, 재연결, 권한 확인, 업그레이드와 위험 작업의 확인 절차는 유지한다. | pairing-recovery, reconnect, cluster, client-detail, updates, legacy-upgrade |
| Apps와 파일 실행 | 바깥쪽 컨트롤만 검토한다. 워커와 네이티브 실행 경로를 유지한다. | apps, files-execute |
| 편집기, PDF, 터미널, 원격 데스크톱 | Monaco, PDF 뷰어, xterm, 스트리밍 영역은 iu 스타일 범위 밖에 둔다. 미저장 변경 확인, 세션 복구, 팝업, 키보드·터치 전달을 유지한다. | editor, file-resources, terminal, desktop 계열 |

각 변경은 대상 화면 테스트와 `styling`, `controls`를 먼저 실행한다. 공통 컴포넌트로 확대하기 전에 `pnpm check`, `pnpm test`, `pnpm build`, `pnpm test:ui`를 실행하고 데스크톱과 터치 화면에서 다시 확인한다.
