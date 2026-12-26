# iu 컴포넌트별 변경과 확인 방법

[비교 노트](guide.md)의 137개 이름을 같은 순서로 정리했다. 이름을 누르면 해당 예제의 소스가 열린다. 저장소 루트에서 `pnpm dev`를 실행하고 문서의 검색창에 컴포넌트 이름을 입력하면 직접 조작할 수 있다.

[레퍼런스 조사](README.md)의 수치와 캡처는 조사 시점의 기록이다. 아래는 `dd4278b` 이후 구현과 예제에서 확인할 수 있는 동작이다.

- [공통 재질](../../packages/iu/src/material.ts)과 [유리 표면](../../packages/iu/src/root.css.ts)에서 테마별 글자색, 경계, 투명도와 흐림을 정한다. 표면 안쪽에 흰 줄을 긋던 그림자를 제거했다. 바깥 그림자와 배경 흐림, 키보드 포커스 표시는 유지한다. 글꼴은 앱에서 불러온다.
- [동작 설정](../../packages/iu/src/motion.css.ts)은 시스템의 동작 줄이기를 따른다. 선택 결과가 위치, 표식이나 글자로도 남는지 확인한다.
- [조작과 배치](../../apps/docs/tests/design.test.mjs), [전환과 동작 줄이기](../../apps/docs/tests/motion.test.mjs), [문서 탐색과 예제](../../apps/docs/tests/site.test.mjs)는 `pnpm test`에 포함된다.

## 간격 바꾸기

예제 제목 옆의 **Compact spacing**을 누른 뒤 트리, 메뉴, 표를 오가며 비교한다. 문서의 탐색 영역과 입력칸의 글자 크기는 그대로다. 아래 높이는 데스크톱에서 기본 글자 크기로 측정했다.

앱에서는 루트나 특정 영역에 `data-density="compact"`를 넣는다. 내부에서 기본 간격으로 돌아갈 영역에는 `data-density="normal"`을 쓴다. [사용 예](../../packages/iu/README.md#density)와 [터치·스크롤·입력 검사](../../apps/docs/tests/density.test.mjs)도 확인할 수 있다.

버튼, 입력칸, 메뉴, 탭, 표와 트리의 한 줄 높이는 공통으로 정한다. 기본은 40px, 컴팩트는 28px다. 터치 화면에서는 각각 44px와 40px다. 패널이 본문보다 덜 두드러지도록 제목 표시줄을 다듬을 때는 [Apple의 패널 지침](https://developer.apple.com/design/human-interface-guidelines/panels?changes=_3)과 [Microsoft의 제목 표시줄 지침](https://learn.microsoft.com/en-gb/windows/apps/design/basics/titlebar-design)을 참고했다.

## 동작과 명령

[비교 자료와 검토 상황](guide.md#동작과-명령)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Button](../../apps/docs/src/pages/ButtonPage.tsx) | 프로필에서 저장만 강조했다. 저장 중에도 버튼의 폭과 이름은 그대로 남는다. |
| [ButtonGroup](../../apps/docs/src/pages/ButtonGroupPage.tsx) | 실행 취소와 다시 실행을 한 줄에 붙였다. 세로로 배치한 파일 작업에서도 경계선 한 개를 공유한다. |
| [Icon](../../apps/docs/src/pages/examples/Icon.tsx) | 추가·검색·닫기 기호를 16px와 20px로 비교한다. 누르는 영역은 기본 40px, 컴팩트 28px다. |
| [Link](../../apps/docs/src/pages/examples/Link.tsx) | 두 줄로 흐르는 한글 링크에도 밑줄이 이어진다. 탐색 목록에서는 행 끝의 빈자리까지 누를 수 있다. |
| [CopyButton](../../apps/docs/src/pages/CopyButtonPage.tsx) | 복사할 값 바로 옆에서 성공과 실패를 알린다. 복사가 거부되면 원문을 선택해 둔다. |
| [ToggleButton](../../apps/docs/src/pages/examples/ToggleButton.tsx) | 저장 전후에도 이름과 위치를 유지한다. 눌림 상태는 채움과 북마크 기호로 구분한다. |
| [ToggleGroup](../../apps/docs/src/pages/examples/ToggleGroup.tsx) | 굵기와 기울임은 함께 켤 수 있고 정렬은 한 방향만 고른다. 같은 문장에서 효과를 비교한다. |
| [Toolbar](../../apps/docs/src/pages/examples/Toolbar.tsx) | 컴팩트에서는 높이가 40px에서 28px로 줄어든다. 방향키로 이동하면 비활성 명령을 건너뛴다. |
| [OverflowList](../../apps/docs/src/pages/examples/OverflowList.tsx) | 남은 너비에서 더 보기 버튼의 자리까지 계산한다. 접히는 항목에 있던 포커스도 따라 이동한다. |
| [KeyboardKey](../../apps/docs/src/pages/examples/KeyboardKey.tsx) | 명령 이름과 단축키를 양쪽에 맞췄다. 여러 키가 한 조합임을 간격으로 보여 준다. |
| [CommandPalette](../../apps/docs/src/pages/examples/CommandPalette.tsx) | 한글로 검색하고 방향키로 결과를 훑을 때도 입력란에 포커스가 남는다. 최근 선택을 다시 찾을 수 있다. |
| [PowerSearch](../../apps/docs/src/pages/examples/PowerSearch.tsx) | 완성한 조건과 편집 중인 값을 분리했다. 앞의 조건을 지워도 작성 중인 필터가 남는다. |
| [MenuButton](../../apps/docs/src/pages/examples/MenuButton.tsx) | 동작 이름과 단축키를 같은 행에 맞췄다. F2로 이름을 고치거나 Esc로 닫고 시작한 버튼에 돌아간다. |
| [Menubar](../../apps/docs/src/pages/examples/Menubar.tsx) | 메뉴바와 펼친 항목의 높이가 함께 40px에서 28px로 줄어든다. 좌우 방향키로 메뉴 사이를 옮겨 본다. |
| [ContextMenu](../../apps/docs/src/pages/examples/ContextMenu.tsx) | 마우스 오른쪽 클릭 위치나 키보드로 연 항목 곁에 메뉴가 뜬다. 휴지통으로 보내기는 마지막에 구분했다. |
| [SpeedDial](../../apps/docs/src/pages/examples/SpeedDial.tsx) | 작업 버튼에서 새 항목의 종류가 순차적으로 펼쳐진다. 움직이는 중에도 명령을 선택할 수 있다. |

## 폼과 입력

[비교 자료와 검토 상황](guide.md#폼과-입력)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Form](../../apps/docs/src/pages/examples/Form.tsx) | 이름과 이메일 다음에 저장을 한 번만 배치했다. 제출한 주소가 보이고 수정하면 이전 결과가 사라진다. |
| [Field](../../apps/docs/src/pages/examples/Field.tsx) | 라벨과 오류 메시지를 입력에 연결했다. 사용 중인 아이디를 수정할 때 입력한 글자는 유지된다. |
| [Fieldset](../../apps/docs/src/pages/examples/Fieldset.tsx) | 알림 수단 질문을 한 번만 읽고 각 행 전체를 눌러 답할 수 있다. |
| [Input](../../apps/docs/src/pages/InputPage.tsx) | 입력칸과 계속 버튼의 높이는 기본 40px, 컴팩트 28px다. 포커스와 오류가 바뀌어도 줄이 밀리지 않는다. |
| [TextField](../../apps/docs/src/pages/examples/TextField.tsx) | 이름·이메일·회원 번호의 라벨과 값이 같은 열에 맞는다. 읽기 전용 값도 선택할 수 있다. |
| [InputGroup](../../apps/docs/src/pages/examples/InputGroup.tsx) | 금액과 통화·기간 단위를 한 테두리에 넣었다. 입력할 때는 숫자만 편집한다. |
| [Textarea](../../apps/docs/src/pages/examples/Textarea.tsx) | 글이 늘거나 화면 폭이 바뀌면 입력란 높이를 다시 잰다. 글자 수는 제한에 가까워질 때만 표시한다. |
| [Editable](../../apps/docs/src/pages/examples/Editable.tsx) | 제목 자리에서 바로 고친다. 저장하거나 취소하면 원래 제목 버튼에 포커스가 돌아간다. |
| [SearchField](../../apps/docs/src/pages/examples/SearchField.tsx) | 입력한 검색어를 지우고 바로 다시 쓸 수 있다. 결과가 없어도 검색창은 같은 자리에 남는다. |
| [NumberField](../../apps/docs/src/pages/examples/NumberField.tsx) | 숙박 인원을 직접 입력하거나 양쪽 버튼으로 한 명씩 조절한다. 한계에서는 해당 방향만 멈춘다. |
| [MaskedField](../../apps/docs/src/pages/examples/MaskedField.tsx) | 전화번호 가운데를 고쳐도 숫자와 구분자 사이의 커서 위치를 따라간다. |
| [PasswordField](../../apps/docs/src/pages/examples/PasswordField.tsx) | 보이기와 숨기기를 전환해도 입력한 값과 선택 범위를 보존한다. |
| [PinInput](../../apps/docs/src/pages/examples/PinInput.tsx) | 붙여 넣은 인증 코드를 칸마다 나눈다. 중간 숫자를 바꿔도 한 줄에 표시된다. |
| [Mentions](../../apps/docs/src/pages/examples/Mentions.tsx) | 여러 줄의 글에서도 커서 옆에 추천 목록이 열린다. 한글 조합을 확정하는 Enter와 항목 선택을 구분한다. |
| [TagsInput](../../apps/docs/src/pages/examples/TagsInput.tsx) | 기존 태그 옆에서 이어서 입력한다. 태그를 지우면 다음 조작할 위치로 포커스를 옮긴다. |
| [FileUpload](../../apps/docs/src/pages/examples/FileUpload.tsx) | 파일별로 형식과 크기를 검사한다. 거절된 파일이 섞여 있어도 유효한 파일을 유지한다. |
| [RichTextEditor](../../apps/docs/src/pages/examples/RichTextEditor.tsx) | 선택한 글자에 서식을 적용한 뒤에도 같은 범위가 선택된다. 도구의 눌림 상태가 서식을 반영한다. |
| [SignaturePad](../../apps/docs/src/pages/examples/SignaturePad.tsx) | 그리기와 이름 입력을 전환해도 획이 남는다. 폭이 바뀌면 원래 좌표를 기준으로 다시 그린다. |

## 선택과 값

[비교 자료와 검토 상황](guide.md#선택과-값)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Checkbox](../../apps/docs/src/pages/CheckboxPage.tsx) | 첫 줄에 맞춘 표식은 기본 20px, 좁은 간격 18px다. 긴 라벨의 두 번째 줄을 눌러도 선택된다. |
| [Radio](../../apps/docs/src/pages/RadioPage.tsx) | 크기가 다른 원의 중심과 글자 줄을 맞췄다. 배송 방법은 방향키로 바꾸고 아래의 크기 예제에서 세 원의 정렬을 비교한다. |
| [RadioGroup](../../apps/docs/src/pages/examples/RadioGroup.tsx) | 알림 주기와 발송 시간에 별도 이름을 부여했다. 한쪽의 선택이 다른 쪽을 해제하지 않는다. |
| [Switch](../../apps/docs/src/pages/SwitchPage.tsx) | 설정 이름을 고정하고 손잡이만 양 끝으로 움직인다. 조직이 관리하는 설정은 잠긴 이유도 읽을 수 있다. |
| [SegmentedControl](../../apps/docs/src/pages/examples/SegmentedControl.tsx) | 일·주·월의 같은 기록을 전환할 때 선택한 칸으로 유리 면이 이동한다. |
| [Select](../../apps/docs/src/pages/examples/Select.tsx) | 선택한 항목 옆에 체크 표시를 남겼다. 다시 열 때는 확정한 값으로 돌아간다. |
| [Combobox](../../apps/docs/src/pages/examples/Combobox.tsx) | 한글을 입력하며 팀을 찾는다. 결과를 훑다가 Esc를 누르면 확정 전 제안을 닫을 수 있다. |
| [Listbox](../../apps/docs/src/pages/examples/Listbox.tsx) | 목록을 펼친 채 선택과 키보드 포커스를 따로 표시한다. 고를 수 없는 항목도 알아볼 수 있다. |
| [Cascader](../../apps/docs/src/pages/examples/Cascader.tsx) | 상위 폴더를 고르면 다음 단계가 생긴다. 경로를 바꿀 때 이전 하위 선택을 정리한다. |
| [TreeSelect](../../apps/docs/src/pages/examples/TreeSelect.tsx) | 이름이 같은 폴더를 상위 경로로 구분한다. 검색과 선택을 한 패널에서 처리한다. |
| [TransferList](../../apps/docs/src/pages/examples/TransferList.tsx) | 각 목록에 검색과 개수를 붙였다. 항목을 옮긴 직후에도 대상 목록에서 결과를 볼 수 있다. |
| [Slider](../../apps/docs/src/pages/examples/Slider.tsx) | 두 손잡이가 만난 뒤에도 다시 벌릴 수 있다. 단일 값과 범위의 현재 수치를 트랙 위에 표시한다. |
| [Rating](../../apps/docs/src/pages/examples/Rating.tsx) | 별을 가리킬 때의 미리보기와 선택한 점수를 분리했다. 포인터를 빼면 확정한 점수로 돌아간다. |

## 날짜와 시간

[비교 자료와 검토 상황](guide.md#날짜와-시간)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Calendar](../../apps/docs/src/pages/examples/Calendar.tsx) | 선택한 기간은 띠로 잇고 처음과 끝만 원으로 표시한다. 달을 넘어가도 범위가 연결된다. |
| [DateField](../../apps/docs/src/pages/examples/DateField.tsx) | 시작·종료를 나눠 입력하고 날짜 순서가 거꾸로면 잘못된 구간을 알린다. |
| [DatePicker](../../apps/docs/src/pages/examples/DatePicker.tsx) | 입력한 날짜에서 달력을 연다. 월요일부터 시작하는 주와 선택 불가 날짜를 예제에서 확인한다. |
| [DateTimePicker](../../apps/docs/src/pages/examples/DateTimePicker.tsx) | 자정을 넘는 녹음의 날짜와 시간을 한 패널에서 고른다. 날짜만 먼저 바뀐 중간값이 제출되지 않는다. |
| [TimeField](../../apps/docs/src/pages/examples/TimeField.tsx) | 시작과 끝을 나란히 놓고 같은 간격으로 조절한다. 예제의 업무 시간은 15분 단위다. |
| [TimePicker](../../apps/docs/src/pages/examples/TimePicker.tsx) | 15분 간격과 다른 기존 예약 시각도 목록에 남긴다. 방향키 이동은 예약 불가 시간을 건너뛴다. |
| [Timestamp](../../apps/docs/src/pages/examples/Timestamp.tsx) | 상대 시각의 정확한 날짜와 시간대를 확인한다. 같은 순간을 서울 기준 한국어 표기로도 보여 준다. |
| [Timer](../../apps/docs/src/pages/examples/Timer.tsx) | 시·분·초에 같은 폭의 숫자를 쓴다. 한 시간이 넘어가는 순간과 일시정지, 초기화를 시험한다. |

## 색 선택

[비교 자료와 검토 상황](guide.md#색-선택)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [ColorPicker](../../apps/docs/src/pages/examples/ColorPicker.tsx) | 저장한 색과 조정 중인 색을 나란히 둔다. 취소하면 이전 투명도까지 복구한다. |
| [ColorArea](../../apps/docs/src/pages/examples/ColorArea.tsx) | 색상 평면의 손잡이와 입력값을 연결했다. 방향키로도 채도와 밝기를 바꾼다. |
| [ColorField](../../apps/docs/src/pages/examples/ColorField.tsx) | 짧은 HEX를 편집하는 동안 타이핑한 형태를 보존한다. 유효한 값은 색상과 투명도 입력에 반영한다. |
| [ColorSlider](../../apps/docs/src/pages/examples/ColorSlider.tsx) | 색상·채도·밝기·투명도마다 실제로 변하는 색을 트랙에 표시한다. |
| [ColorSwatch](../../apps/docs/src/pages/examples/ColorSwatch.tsx) | 체크무늬 바탕 위에서 투명한 색을 확인한다. 같은 파랑도 불투명도에 따라 구분된다. |
| [ColorWheel](../../apps/docs/src/pages/examples/ColorWheel.tsx) | 원 가운데 현재 색과 각도를 놓았다. 359°와 0° 사이를 연속으로 이동하고 부모 폭에 맞춰 지름을 줄인다. |

## 탐색과 구조

[비교 자료와 검토 상황](guide.md#탐색과-구조)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [AppShell](../../apps/docs/src/pages/examples/AppShell.tsx) | 폭이 좁아지면 탐색과 본문이 세로로 놓인다. 기존 본문에 넣을 때는 embedded로 main의 중복을 피한다. |
| [Sidebar](../../apps/docs/src/pages/examples/Sidebar.tsx) | 현재 위치와 펼침 상태를 구분했다. 접은 뒤에는 숨겨진 링크로 포커스가 들어가지 않는다. |
| [NavigationMenu](../../apps/docs/src/pages/examples/NavigationMenu.tsx) | 현재 페이지의 링크와 하위 메뉴를 여는 버튼을 구분한다. 키보드로 항목을 열고 돌아올 수 있다. |
| [BottomNavigation](../../apps/docs/src/pages/examples/BottomNavigation.tsx) | 기호 아래에 한글 이름을 남기고 현재 위치에만 선택 면을 표시한다. |
| [Breadcrumbs](../../apps/docs/src/pages/examples/Breadcrumbs.tsx) | 긴 경로는 중간만 접고 현재 페이지를 남긴다. 생략한 상위 경로를 다시 펼칠 수 있다. |
| [Tabs](../../apps/docs/src/pages/examples/Tabs.tsx) | 연결된 패널이 바뀔 때는 선택한 탭 아래로 선이 움직인다. 보기 전환용 분할 선택과 구별된다. |
| [Pagination](../../apps/docs/src/pages/examples/Pagination.tsx) | 자리 수와 생략 표시가 바뀌어도 페이지 전환 버튼이 밀리지 않는다. 현재 항목 범위를 따로 보여 준다. |
| [TableOfContents](../../apps/docs/src/pages/examples/TableOfContents.tsx) | 목차에서 제목을 누르면 해당 글 안에서 이동한다. 읽는 위치와 제목의 포커스가 이어진다. |
| [Stepper](../../apps/docs/src/pages/examples/Stepper.tsx) | 완료한 단계는 체크로 바꾸고 현재 단계의 번호를 강조한다. 뒤로 가도 폼 내용이 남는다. |
| [Accordion](../../apps/docs/src/pages/examples/Accordion.tsx) | 제목에 포인터를 올리면 바깥 모서리만 둥글다. 펼쳐진 항목의 제목과 내용이 이어지고 화살표가 함께 움직인다. |
| [Collapsible](../../apps/docs/src/pages/examples/Collapsible.tsx) | 파일 이름과 크기를 남기고 세부 정보만 접는다. 열기와 닫기가 한 자리에서 이어진다. |
| [TreeView](../../apps/docs/src/pages/examples/TreeView.tsx) | Reports와 2026을 펼치고 파일을 선택한 뒤 간격을 바꿔 본다. 선택과 펼침 상태가 유지된다. 컴팩트 행은 마우스로 조작할 때 28px, 터치할 때 40px다. |

## 겹쳐지는 화면

[비교 자료와 검토 상황](guide.md#겹쳐지는-화면)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Dialog](../../apps/docs/src/pages/examples/Dialog.tsx) | 목록이 길어도 저장과 취소는 화면에 남는다. 흐린 배경을 클릭하면 변경을 저장하지 않고 대화상자가 닫힌다. |
| [AlertDialog](../../apps/docs/src/pages/examples/AlertDialog.tsx) | 흐린 배경을 누르면 취소된다. 확인을 누른 뒤에는 요청이 끝날 때까지 버튼과 배경 클릭을 모두 잠근다. |
| [Drawer](../../apps/docs/src/pages/examples/Drawer.tsx) | 필터를 고른 뒤 바깥을 누르면 변경을 적용하지 않고 닫힌다. 안에서 시작해 바깥에서 끝난 드래그에는 열린 채로 남는다. |
| [Popover](../../apps/docs/src/pages/examples/Popover.tsx) | 단축키와 관련 링크를 버튼 곁에 표시한다. Esc로 닫고 시작 위치로 돌아간다. |
| [Tooltip](../../apps/docs/src/pages/TooltipPage.tsx) | 도구의 이름과 부가 설명을 나눴다. 마우스를 올리거나 키보드로 이동해 열고 Esc로 닫는다. |
| [HoverCard](../../apps/docs/src/pages/examples/HoverCard.tsx) | 편집자 이름 곁에서 프로필과 이메일을 확인한다. 포인터가 카드로 이동하는 동안 내용을 유지한다. |
| [FloatingPanel](../../apps/docs/src/pages/examples/FloatingPanel.tsx) | 제목 표시줄은 기본 40px, 컴팩트 28px다. 제목이 길어도 닫기 버튼이 보인다. 제목 표시줄로 옮기고 모서리로 크기를 바꾼다. |
| [Tour](../../apps/docs/src/pages/examples/Tour.tsx) | 안내를 현재 대상 곁에 붙였다. 키보드로 다음 단계를 계속 진행하고 끝나면 시작 버튼으로 돌아간다. |
| [FocusTrap](../../apps/docs/src/pages/examples/FocusTrap.tsx) | 편집 중 새 입력란을 넣거나 뺄 때 Tab의 이동 경로도 바뀐다. Esc로 나오면 편집 버튼에 돌아간다. |
| [Portal](../../apps/docs/src/pages/examples/Portal.tsx) | 바깥에 표시하는 알림에도 원래 영역의 글꼴, 색과 읽기 방향을 적용한다. |
| [VisuallyHidden](../../apps/docs/src/pages/examples/VisuallyHidden.tsx) | 같은 ‘Remove’ 버튼도 화면 읽기 도구에서는 각 파일 이름과 함께 들린다. |

## 목록과 데이터

[비교 자료와 검토 상황](guide.md#목록과-데이터)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [List](../../apps/docs/src/pages/examples/List.tsx) | 읽는 순서가 있는 절차에는 번호를 남겼다. 다른 페이지로 가는 행은 빈자리까지 누를 수 있다. |
| [DataList](../../apps/docs/src/pages/examples/DataList.tsx) | 주문 내역의 라벨과 값을 나누고 복사 버튼을 주문 번호 바로 옆에 붙였다. |
| [GridList](../../apps/docs/src/pages/examples/GridList.tsx) | 첨부할 파일을 격자에서 고른다. 폭에 따라 열 수가 변해도 마지막 짧은 행에서 방향키로 돌아올 수 있다. |
| [Table](../../apps/docs/src/pages/examples/Table.tsx) | 수량과 금액을 오른쪽에 맞췄다. 주문 항목과 할인 다음에 합계를 표시한다. |
| [DataTable](../../apps/docs/src/pages/examples/DataTable.tsx) | 정렬과 검색, 선택의 범위를 구분했다. 현재 페이지와 선택한 행 수를 확인하며 목록을 바꾼다. |
| [DataGrid](../../apps/docs/src/pages/examples/DataGrid.tsx) | 스크롤하다가 40px 행을 28px로 줄여도 같은 행이 위쪽에 남는다. 화면 밖으로 나간 셀의 편집 내용을 보존한다. |
| [Virtualizer](../../apps/docs/src/pages/examples/Virtualizer.tsx) | 앞쪽에 높이가 다른 활동 기록이 추가돼도 읽던 행이 같은 자리에 남는다. |
| [Chart](../../apps/docs/src/pages/examples/Chart.tsx) | 양수와 음수를 하나의 0선 양쪽에 그린다. 예측값으로 전환하면 막대 길이가 새 값으로 움직인다. |
| [Statistic](../../apps/docs/src/pages/examples/Statistic.tsx) | 숫자와 단위의 크기를 달리하고 이전 기간과의 차이를 짧은 문장으로 남겼다. |
| [Timeline](../../apps/docs/src/pages/examples/Timeline.tsx) | 사건, 시각, 다음 조치를 순서대로 읽는다. 현재 검토할 단계가 지난 기록보다 또렷하다. |

## 상태와 피드백

[비교 자료와 검토 상황](guide.md#상태와-피드백)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Alert](../../apps/docs/src/pages/examples/Alert.tsx) | 연결이 끊겨도 계속 입력할 수 있다는 점과 동기화 시점을 알린다. 알림을 닫아도 초안은 유지된다. |
| [Badge](../../apps/docs/src/pages/examples/Badge.tsx) | 배송 목록에서 지연된 노선에만 상태 표시가 붙는다. |
| [Tag](../../apps/docs/src/pages/examples/Tag.tsx) | 분류 이름, 필터 선택, 제거 동작이 각기 다른 모양과 누르는 영역을 갖는다. |
| [Indicator](../../apps/docs/src/pages/examples/Indicator.tsx) | 아바타 위에 접속 상태를 작게 표시한다. 상태 이름도 보여 줘 색에만 의존하지 않는다. |
| [EmptyState](../../apps/docs/src/pages/examples/EmptyState.tsx) | 일치하는 항목이 없을 때 전체 목록으로 돌아가는 동작을 제공한다. 초기화 후 검색창에 바로 입력할 수 있다. |
| [Result](../../apps/docs/src/pages/examples/Result.tsx) | 일부 파일만 실패하면 원인과 실패한 파일을 보여 주고 해당 파일만 다시 시도한다. |
| [Toast](../../apps/docs/src/pages/examples/Toast.tsx) | 연속 보관은 같은 알림에 모은다. 실행 취소로 묶어서 복구할 수 있다. |
| [Skeleton](../../apps/docs/src/pages/examples/Skeleton.tsx) | 실제 활동 목록과 같은 행 높이와 사진, 이름, 시각 위치를 유지한다. |
| [Spinner](../../apps/docs/src/pages/examples/Spinner.tsx) | 응답이 빠를 때 아이콘이 깜빡이지 않게 표시를 늦춘다. 대기 중인 일은 글자로 함께 표시한다. |
| [LoadingOverlay](../../apps/docs/src/pages/examples/LoadingOverlay.tsx) | 저장 중인 영역의 입력만 잠그고 완료 시 원래 작업 위치를 유지한다. |
| [Progress](../../apps/docs/src/pages/examples/Progress.tsx) | 진행률을 아는 작업과 완료 시점을 모르는 작업을 구분한다. 세로 배치에서도 선 두께가 유지된다. |
| [Meter](../../apps/docs/src/pages/examples/Meter.tsx) | 전체 저장 공간에서 사용량과 남은 용량을 함께 읽는다. 값이 변하면 채운 길이도 따라간다. |

## 배치와 표면

[비교 자료와 검토 상황](guide.md#배치와-표면)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Card](../../apps/docs/src/pages/CardPage.tsx) | 표지 위 유리 링크는 전체를 눌러 이동한다. 버튼이 여럿이면 카드 본문과 동작 영역을 분리한다. |
| [Stack](../../apps/docs/src/pages/examples/Stack.tsx) | 제목과 설명은 가깝게 묶고 저장과 탐색에는 더 넓은 간격을 뒀다. 폭이 좁으면 동작이 다음 줄로 내려간다. |
| [Grid](../../apps/docs/src/pages/examples/Grid.tsx) | 실제 그림과 제목을 같은 폭에 맞춘다. 사용 가능한 폭에 따라 한 줄의 열 수가 바뀐다. |
| [Masonry](../../apps/docs/src/pages/examples/Masonry.tsx) | 비율이 다른 그림의 높이를 유지하며 열을 채운다. 화면 폭이 바뀌어도 그림을 찌그러뜨리지 않는다. |
| [Separator](../../apps/docs/src/pages/examples/Separator.tsx) | 두 설정 사이에 가는 선 한 개를 놓았다. 기호와 들여쓰기는 다음 행에도 같은 자리를 쓴다. |
| [Splitter](../../apps/docs/src/pages/examples/Splitter.tsx) | 목록과 본문의 경계를 드래그하거나 방향키로 움직인다. 최소·최대 크기를 넘지 않는다. |
| [ScrollArea](../../apps/docs/src/pages/examples/ScrollArea.tsx) | 목록을 더 읽을 수 있는 방향에만 그림자가 보인다. 끝에 닿으면 해당 표시가 사라진다. |
| [AspectRatio](../../apps/docs/src/pages/examples/AspectRatio.tsx) | 같은 그림을 가로 배너와 정사각형 표지에 맞췄다. 그림이 도착하기 전에 두 자리의 크기가 정해진다. |

## 문자와 문서

[비교 자료와 검토 상황](guide.md#문자와-문서)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Text](../../apps/docs/src/pages/examples/Text.tsx) | 한글과 영문을 함께 놓고 제목, 보조 설명, 재생 시간의 크기와 숫자 폭을 맞췄다. |
| [Heading](../../apps/docs/src/pages/examples/Heading.tsx) | 긴 한글 제목을 단어 경계에서 균형 있게 나눈다. 제목 단계와 화면의 글자 크기는 따로 지정할 수 있다. |
| [Paragraph](../../apps/docs/src/pages/examples/Paragraph.tsx) | 본문을 읽기 좋은 폭으로 제한했다. 한글 문장과 링크가 있는 영문 문단을 함께 볼 수 있다. |
| [Prose](../../apps/docs/src/pages/examples/Prose.tsx) | 제목·문단·표·목록의 간격을 하나의 글 안에서 맞췄다. 글 속 폼은 입력 컴포넌트의 모양을 유지한다. |
| [Quote](../../apps/docs/src/pages/examples/Quote.tsx) | 인용한 문장과 출처를 글자 크기와 간격으로 구분했다. 색 띠 없이도 출처가 본문과 나뉜다. |
| [Highlight](../../apps/docs/src/pages/examples/Highlight.tsx) | 일치한 말은 모두 표시한다. 다음 결과로 이동하면 현재 단어에만 더 진한 면과 밑줄이 남는다. |
| [Code](../../apps/docs/src/pages/examples/Code.tsx) | 긴 파일 경로는 본문 안에서 줄이 바뀐다. 줄 끝에 여백이 두 번 붙지 않는다. |
| [CodeBlock](../../apps/docs/src/pages/CodeBlockPage.tsx) | 파일 이름과 복사 버튼을 코드에서 분리했다. 화면에서 줄을 접어 읽어도 복사한 원본은 그대로다. |
| [Markdown](../../apps/docs/src/pages/examples/Markdown.tsx) | 작성 중인 코드 블록이 완성돼도 앞 문단을 유지한다. 표의 숫자 열은 오른쪽에 맞춘다. |

## 이미지와 신원

[비교 자료와 검토 상황](guide.md#이미지와-신원)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [Avatar](../../apps/docs/src/pages/examples/Avatar.tsx) | 사진이 오기 전과 실패한 뒤에도 같은 크기를 유지한다. 한글 한 글자와 영문 이니셜을 함께 확인한다. |
| [AvatarGroup](../../apps/docs/src/pages/examples/AvatarGroup.tsx) | 폭에 맞춰 보이는 인원수를 바꾼다. 남은 인원 버튼에서 전체 명단을 열고 키보드로 스크롤한다. |
| [Image](../../apps/docs/src/pages/examples/Image.tsx) | 정상 이미지와 실패 화면이 같은 영역을 사용한다. 복구할 때 아래 동작 버튼이 밀리지 않는다. |
| [Carousel](../../apps/docs/src/pages/examples/Carousel.tsx) | 스와이프와 방향키로 그림을 넘긴다. 자동 재생은 선택 사항이고 조작을 시작하면 멈춘다. |
| [ImageViewer](../../apps/docs/src/pages/examples/ImageViewer.tsx) | 보고 싶은 지점을 두 번 눌러 확대한다. 원본 크기와 화면 맞춤을 오가고 이미지 바깥까지 밀리지 않게 했다. |
| [ImageCropper](../../apps/docs/src/pages/examples/ImageCropper.tsx) | 자유 비율, 정사각형, 16대 9 중에서 고른다. 자르기 영역과 표시한 크기가 원본 픽셀을 기준으로 일치한다. |
| [QRCode](../../apps/docs/src/pages/examples/QRCode.tsx) | 코드 주변에 흰 여백을 확보했다. 같은 주소를 화면에서 눌러 열거나 복사할 수 있다. |

## 대화와 AI

[비교 자료와 검토 상황](guide.md#대화와-ai)

| 예제 | 화면에서 확인할 점 |
| --- | --- |
| [ChatLayout](../../apps/docs/src/pages/examples/ChatLayout.tsx) | 이전 메시지를 불러와도 읽던 대화가 움직이지 않는다. 새 메시지로 이동하는 버튼은 작성창을 가리지 않는다. |
| [ChatComposer](../../apps/docs/src/pages/examples/ChatComposer.tsx) | 입력, 첨부, 전송과 중지를 한 영역에 묶었다. 중지해도 초안과 첨부를 유지한다. |
| [ChatMessage](../../apps/docs/src/pages/examples/ChatMessage.tsx) | 같은 사람이 이어 쓰는 글은 반복 정보를 줄인다. 복사와 평가 동작은 메시지 곁에 둔다. |
| [ChatMessageMetadata](../../apps/docs/src/pages/examples/ChatMessageMetadata.tsx) | 파일 이름 곁에 시각, 업로드 실패 표시와 재시도를 놓았다. 다시 보내면 전송 상태가 바뀐다. |
| [ChatSystemMessage](../../apps/docs/src/pages/examples/ChatSystemMessage.tsx) | 날짜, 대화 참여 알림, 새 메시지 경계가 일반 메시지와 다른 간격과 두께로 보인다. |
| [ChatToolCalls](../../apps/docs/src/pages/examples/ChatToolCalls.tsx) | 승인 범위와 실패 원인을 먼저 펼친다. 끝난 작업은 묶어서 표시하고 필요할 때 다시 볼 수 있다. |
| [Citation](../../apps/docs/src/pages/examples/Citation.tsx) | 출처 링크 옆에서 미리보기를 연다. 설명을 확인하고 돌아와도 원래 문단은 밀리지 않는다. |
