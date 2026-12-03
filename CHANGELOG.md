# MDGlance 변경 이력

## [v0.1.0] - 2026-12-03

### Added
- **오픈소스 공식 GitHub 저장소 공개 (`https://github.com/BongCheolShin/mdglance`)**:
  - MIT 라이선스(`LICENSE`), 외부 공개용 `README.md`, 전체 프론트엔드(React 19 + TypeScript) 및 백엔드(Tauri 2 + Rust) 소스코드, 빌드 스크립트, 테스트 슈트(14개 파일, 42개 단위 테스트), 샘플 문서(`fixtures/`) 정비 및 공개 배포.
  - 내부 문서(`README.md`, `tasks.md`, `validation.md`, `CHANGELOG.md`) 최신 상태 정합성 동기화.

## [0.1.0-rc2] - 2026-11-23

### Added
- **Windows 10/11 x64 데스크톱 빌드 및 NSIS 인스톨러 최신화 (`FT-008`, `DESK-002-1`)**:
  - `MDGlance_0.1.0_x64-setup.exe` (3.97 MB) 패키징 갱신 완료 (`scripts/build-desktop.ps1`).
  - KaTeX 수식, Mermaid 다이어그램(SVG), YAML Frontmatter 메타데이터 표, 인쇄/PDF 내보내기(`Ctrl+P`), 폰트 배율 조절(80%~200%), 외부 파일 1초 스마트 Live Reload, 상태바 독서 통계 및 파일정보 등 최신 기능 전체 임베딩.
  - Vitest 14개 파일, 42개 단위 테스트 100% 통과 검증 완료.

## [Unreleased] - 2026-11-12

### Added
- **본문 폰트 사이즈 확대/축소 및 줌 리셋 (`FT-010`, `ADR-020`)**:
  - 단축키: `Cmd/Ctrl + +`/`=`(확대), `Cmd/Ctrl + -`(축소), `Cmd/Ctrl + 0`(100% 기본값 복원).
  - 마우스/트랙패드: `Ctrl + Wheel` 줌 지원 (80% ~ 200% 범위).
  - CSS 변수 `--content-font-scale`를 통한 제목, 본문, 코드, 인용문 일괄 비례 확대.
  - `localStorage`(`mdglance_font_scale`) 영구 저장 및 앱 재실행 시 자동 복원.
- **외부 마크다운 파일 수정 실시간 1초 스마트 감지 (Live Reload) (`FT-011`, `ADR-021`)**:
  - 외부 에디터(VS Code, Obsidian, 메모장 등)에서 파일 저장 시 1초 간격 초경량 mtime 폴링으로 변경 감지 후 본문/목차 자동 갱신.
  - 다른 에디터 작업 후 창 클릭(포커스 복귀) 시 딜레이 없이 즉시 1회 검사 및 반영.
  - 자동 갱신 시 읽고 있던 스크롤 위치 완벽 보존.
  - 수동 새로고침 단축키 `Cmd/Ctrl + R` 및 `F5` 지원.
- **전용 인쇄 CSS(@media print) 및 PDF 내보내기 지원 (`FT-012`, `ADR-022`)**:
  - 단축키: `Cmd/Ctrl + P` 및 메뉴바 `파일 > 인쇄 / PDF로 내보내기...`.
  - 인쇄 시 메뉴바, 사이드바, 탭 바, 상태바 자동 숨김 및 A4 규격 순백 배경/고대비 블랙 텍스트 전용 출력 스타일 적용.
  - 코드 블록 및 표 페이지 넘김 시 잘림 방지(`break-inside: avoid`).
- **하단 상태바 독서 통계 및 뷰어 통합 제어 센터 고도화 (`FT-013`, `ADR-023`)**:
  - [좌측]: 인코딩(`UTF-8`) • 파일 크기(B / KB / MB) • 파일 절대 경로.
  - [중앙]: 공백 제외 글자 수 • 단어 수 • 예상 읽는 시간(한국어 분당 500자 기준).
  - [우측]: 현재 폰트 배율(`100%`) 및 `[-]`, `[+]` 줌 버튼 • 목차 개수 • 실시간 동기화 상태 배지.
- **오픈소스 공식 GitHub 저장소 연동 및 도움말(F1) 최신화 (`FT-014`)**:
  - 메뉴바 및 F1 도움말 모달에서 `https://github.com/BongCheolShin/mdglance` 공식 저장소 바로가기 연결.
  - F1 도움말 모달에 신규 단축키(폰트 줌, 인쇄, 새로고침) 일람 최신화.
- **macOS v0.1.0 릴리즈 번들링 및 `/Applications` 정식 설치 완료 (`FT-014`)**:
  - `MDGlance.app` (5.10 MB) 및 `MDGlance_0.1.0_aarch64.dmg` (2.81 MB) 최신 빌드 완료 및 맥북 응용 프로그램 폴더 덮어쓰기 설치.

### Fixed
- **대용량 문서 검색 시 C++ 렌더러 프로세스 강제 종료(SIGSEGV Crash) 원천 차단 (`FT-009`, `ADR-019`)**:
  - `new Highlight(...ranges)` 가변 인자 전개로 인해 매칭 건수가 많을 때 자바스크립트 엔진 스택을 초과하여 웹뷰가 죽던 문제를 `new Highlight()` 인스턴스 생성 후 `.add()` 점진 등록 방식으로 전환하여 원천 해결.
  - Fallback 시 React Fiber 가상 DOM을 깨뜨리던 `normalize()` 호출을 제거하여 화면 백화(Whiteout) 방어.
  - 검색어 타이핑 중 매칭마다 강제 호출되던 `scrollIntoView`를 제거하여 화면 떨림 및 GPU 렌더링 병목 해결 (Enter 키 또는 다음/이전 클릭 시에만 안정적 스크롤 이동).

## [Unreleased] - 2026-11-08

### Added
- **Windows 10/11 x64 데스크톱 빌드 및 NSIS 정식 인스톨러 생성 (`FT-008`, `ADR-017`)**:
  - `scripts/build-desktop.ps1` PowerShell 빌드 자동화 스크립트 작성 및 원클릭 릴리즈 번들링 지원.
  - Windows 공식 NSIS 인스톨러 `MDGlance_0.1.0_x64-setup.exe` (1.76 MB) 생성 완료.
  - 탐색기 파일 연결(`.md`, `.markdown`, `.mdown`, `.mkdn`), 시작 메뉴/바탕화면 바로가기 및 언인스톨러 자동 생성.
  - 인스톨러 자체에 MDGlance 공식 아이콘(`.ico`)을 직접 임베딩하여 기본 설치 아이콘 대신 전용 아이콘으로 표시.
- **공식 앱 아이콘 2차 개편: 투명 배경 & 전면 대형 마크다운 문서 시트 (`ADR-016`)**:
  - 사용자 피드백을 반영하여 겉의 민트색 사각형 타일 배경을 완전히 제거(투명화).
  - 모서리가 접힌 순백색 문서 시트를 전면에 대폭 확대(캔버스의 88% 폭, 92% 높이)하고 대형 볼록 렌즈 뷰파인더와 `.md` 각인을 얹은 독립형 문서 아이콘 확정.
  - Windows `.ico`, macOS `.icns`, 웹 파비콘 및 모바일 전 규격 34개 에셋 재생성 완료.
- **Windows 인앱 테마 동기화 메뉴바(`MenuBar`) 도입 (`ADR-018`)**:
  - Windows 환경 최상단에 테마와 100% 동기화되는 메뉴바(`파일(F)  보기(V)  도움말(H)`)를 직접 구현.
  - OS Win32 메뉴바의 다크 모드 미지원(하얗게 뜨는 문제)을 원천 해결하여, 다크 모드에서는 딥 옵시디언 다크, 라이트 모드에서는 소프트 민트 화이트로 일체화된 메뉴 제공.
  - Windows 표준 접근키(`Alt+F`, `Alt+V`, `Alt+H`), 마우스 호버 자동 전환, 드롭다운 액션 및 `ESC` 닫기 완벽 지원.
- **라이트/다크 모드 상단 타이틀바 DWM 일체감 완성 (`ADR-018`)**:
  - Windows 11 DWM 타이틀바 색상을 앱 테마(`Dark`/`Light`)와 네이티브 커맨드(`set_window_theme`)로 실시간 동기화하여 라이트 모드에서는 밝고 깨끗한 화이트 타이틀바, 다크 모드에서는 창 전체가 딥 옵시디언 톤으로 매끄럽게 연결되도록 구현.
- **테마 동기화 모던 슬림 스크롤바(Custom Scrollbar) 적용 (`ADR-018`)**:
  - Windows WebView2 환경에서 다크 모드 전환 시 기본 Win32 밝은 회색 스크롤바가 이질적으로 노출되던 원인을 분석하고, CSS `color-scheme: light/dark` 선언 및 `scrollbar-color`, `::-webkit-scrollbar` 커스텀 스타일 전면 적용.
  - 다크 모드에서는 딥 옵시디언 톤 슬림 썸(`--scrollbar-thumb: #1d3d34`, 호버 시 `#2dd4bf` 에메랄드 민트), 라이트 모드에서는 소프트 민트 썸(`--scrollbar-thumb: #b8d9cd`, 호버 시 `#86bfa9`)으로 마크다운 뷰어 본문, 파일 탐색기 사이드바, 목차(Outline) 패널 전반의 디자인 일체감 완성.
- **단축키 안내 OS 감지 (`Cmd` -> `Ctrl` 자동 분기)**:
  - Windows 환경 접속 시 초기 화면 및 F1 단축키 도움말 모달, 탭 닫기 툴팁에서 `Cmd` 대신 `Ctrl`(`Ctrl+O`, `Ctrl+W`, `Ctrl+F`, `Ctrl+1`, `Ctrl+2`, `Ctrl+T`)로 정확히 표기되도록 수정.
- **Windows 단일 인스턴스(Single Instance) 연동 (`ADR-017`)**:
  - `tauri-plugin-single-instance` 도입: 탐색기에서 `.md` 파일 더블클릭 시 새 창이 뜨지 않고 기존 실행 창으로 포커스 이동 및 탭 자동 추가.
  - 2차 프로세스 위임 후 즉시 정상 종료(ExitCode 0) 확인.

### Fixed
- **대용량 문서 검색 시 프로그램 비정상 종료(Crash) 버그 해결 (`FR-009`, `ADR-019`)**:
  - 기존 구현이 검색어 입력 시마다 수만 개의 텍스트 노드를 직접 분할하고 `<mark>` 태그로 치환(`replaceChild`)하면서, 부모 노드의 반복적인 `normalize()` 호출 및 React 가상 DOM(Fiber)과의 충돌(DOMException)로 인해 대용량 문서에서 렌더러가 멈추거나 앱이 강제 종료되던 원인을 원천 해결.
  - **CSS Custom Highlight API (`CSS.highlights`) 전면 도입**: DOM 노드를 전혀 변형하거나 복제하지 않고 순수 `Range` 객체만을 GPU 하드웨어 가속 레이어에 등록하여 하이라이트를 표시하므로, 대용량 문서에서도 가상 DOM 충돌 0건 및 초고속 검색 보장.
  - **검색어 150ms 디바운스(Debounce)** 적용으로 한글 자모 조합 및 연속 타이핑 시 불필요한 전체 문서 재탐색 방지.
  - **최대 매치 상한(1,000건) 및 정규식 무한루프 방지** 안전장치 추가.
  - `MarkdownViewer`에 `React.memo` 적용 및 뷰어 전용 `ErrorBoundary`를 배치하여 예기치 않은 오류 시에도 프로그램이 죽지 않고 안전하게 복구되도록 방어.
- **기본 테마 다크 모드(`dark`) 기본화 및 Windows 타이틀바 초기 로딩 화이트 플래시 방지 (`ADR-018`)**:
  - 기존 기본 테마(`system`)가 Windows OEM / 업무용 환경에서 '밝은 모드'로 판별되어 노트북 재부팅 후 초기 기동 시 상단 타이틀바 및 화면이 밝은 색으로 시작되던 문제를 해결.
  - MDGlance의 시그니처 테마인 **다크 모드(`dark`)를 앱 기본값으로 설정**하고 순환 전환 순서를 `dark -> light -> system -> dark`로 정돈.
  - `tauri.conf.json`의 윈도우 생성 테마를 `"theme": "Dark"`로 지정하고, Rust 초기화(`.setup()`) 시 즉시 다크 테마를 적용하여 창 생성 0ms 순간부터 다크 타이틀바 보장.
  - `index.html` 최상단 `<head>`에 테마 복원 인라인 스크립트를 탑재하여 React 로딩 전 FOUC(화이트 플래시) 완전 차단.
  - `set_window_theme` 호출 시 항상 평가된 실질 테마(`resolvedTheme`: `'dark'` | `'light'`)를 전달하여 DWM 타이틀바 색상이 100% 동기화되도록 수정.
- **Windows 전역 단축키(`Alt+Z` 집중 모드, `F11` 전체 화면, `Ctrl+W` 탭 닫기) 미동작 해결**:
  - Windows 환경에서 Win32 OS 네이티브 메뉴를 인앱 메뉴바로 대체하면서 프론트엔드 키다운 리스너에 누락되었던 `Alt+Z`(집중 읽기 모드 토글), `F11`(전체 화면 토글), `Ctrl+W`(현재 탭 닫기), `Ctrl+Shift+W`(모든 탭 닫기) 핸들러를 전면 보강.
  - 한글 IME 입력 상태에서도 영문 단축키가 오작동 없이 즉시 반응하도록 `e.key`와 `e.code`(`KeyZ`, `KeyW`, `KeyF`, `KeyV`, `KeyH` 등) 이중 판별 로직 적용.
  - Rust 백엔드에 권한 제한 없는 네이티브 윈도우 커맨드 `toggle_fullscreen`을 신설하고 `capabilities/default.json`에 창 제어 퍼미션 보강.
- **Windows CRLF(`\r\n`) 개행 문서 목차(Outline) 누락 버그 해결**:
  - Windows 스타일 줄바꿈(`\r\n`) 문서 파싱 시 정규식 끝(`$`)과 `\r` 문자의 충돌로 인해 대다수 헤딩이 추출되지 못하던 문제를 `\r\n` / `\r` 개행 완전 정규화로 원천 해결.
- **목차(Outline) 가독성 및 UI/UX 대폭 개편**:
  - 헤딩 레벨별 구분을 위해 텍스트 앞에 선명한 `H1`, `H2`, `H3` 미니 뱃지 도입.
  - 텍스트 컬러를 배경과 뚜렷이 대비되는 본문 컬러(`var(--text-primary)`)로 개선하여 흐릿하게 보이던 문제 해결.
  - 패널 너비를 240px에서 260px로 여유 있게 확장하고, 활성 항목 좌측에 세련된 액센트 바(Accent Bar) 인디케이터 적용.

## [v0.1.0-macos] - 2026-11-07

### Added
- **macOS 한국어 네이티브 시스템 메뉴바 개편 (`ADR-015`)**:
  - `Edit(편집)` 메뉴를 과감히 제거하고 로컬 Markdown 뷰어 본질에 집중된 메뉴 구조 구축.
  - `파일`: 파일 열기(`Cmd+O`), 폴더 열기(`Cmd+Shift+O`), 현재 탭 닫기(`Cmd+W`), 모든 탭 닫기(`Opt+Cmd+W`).
  - `보기`: 탐색기 패널 토글(`Cmd+1`), 목차 패널 토글(`Cmd+2`), 집중 읽기 모드(`Alt+Z`), 문서 내 검색(`Cmd+F`), 테마 전환(`Cmd+T`).
  - `도움말`: 사용법 및 단축키 안내 팝업(`F1` / `HelpModal`), GitHub 저장소 방문.
  - Rust 메뉴 이벤트(`menu-action`) 및 프론트엔드 액션 100% 양방향 바인딩.
- **앱 내부 상단 탭 메뉴(헤더) UI 정돈**:
  - 좌측 브랜드 영역에 에메랄드 민트 인디케이터 적용 및 슬림한 '열기' 버튼 배치.
  - 우측 도구 아이콘 모음에 기능별 미세 구분선(`divider`)을 추가하여 검색 / 뷰포트 / 도움말 & 설정 그룹핑 정돈.
- **아이콘 연계 민트 테마 색감 통합 (Light / Dark 모드 전면 적용)**:
  - 밝은 모드: 순백색 문서 본문 위에 은은한 파스텔 민트 틴트 패널(`--bg-secondary: #f4faf7`), 딥 틸/민트 엑센트(`--accent-color: #0d9488`), 소프트 민트 보더와 뱃지 적용.
  - 다크 모드: 차가운 네이비 블루 대신 깊이 있는 딥 옵시디언 민트 슬레이트(`--bg-primary: #0a1311`), 아이콘 렌즈와 일치하는 발광 민트 엑센트(`--accent-color: #2dd4bf`), 부드러운 민트 화이트 텍스트(`--text-primary: #f0fdf9`)로 아이콘과 완벽한 시각적 일체감 구현.
- **MDGlance 공식 앱 아이콘 개편 (파스텔 민트 & 볼록 렌즈 뷰파인더, `ADR-016`)**:
  - 기존 마크다운 클리셰인 'M과 화살표'를 완전히 배제하고, 마크다운 뷰어 본연의 성격을 살린 '파스텔 민트 배경 + 순수 무지 종이 + 볼록(Convex) 렌즈 뷰파인더' 디자인 확정 채택.
  - 디테일한 금속 텍스처를 덜어내고 부드러운 파스텔 톤 림과 자연스러운 볼록(Bulge) 광학 굴절로 `.md` 텍스트를 직관적으로 확대 강조.
  - macOS Big Sur+ 스퀘어클 규격 `icon.icns`, Windows `icon.ico`, 웹 파비콘 및 모바일(iOS/Android) 전 규격 아이콘 재생성 및 패키지 탑재 완료.

### Fixed
- **목차(Outline) 클릭 시 본문 위치로 스크롤 이동되지 않던 버그 해결**:
  - `Outline`의 헤딩 ID 추출 로직과 `MarkdownViewer`의 헤딩 태그 ID 부여 로직 간 불일치를 해결하기 위해 공통 `createSlugTracker` 유틸리티 도입.
  - 헤딩 클릭 시 해당 위치로 부드럽게 스크롤 점프(`scrollIntoView`) 동작 보증 및 `scroll-margin-top` 적용.
- **UI 간소화 및 정돈**:
  - 본문 상단의 불필요한 '임시 미리보기 탭 / 탭 고정' 네모 박스를 완전히 제거하여 본문 최상단부터 시원하게 표시되도록 정리.
  - 사이드바 파일 목록에서 이미지 확장자를 제외하고 순수 Markdown(`.md`, `.markdown`, `.mdown`, `.mkdn`) 파일만 깔끔하게 노출.
- **로컬 파일/폴더 접근 권한(Tauri 2 `forbidden path`) 문제 해결**:
  - `tauri-plugin-fs`의 보안 스코프 제약으로 인해 임의의 사용자 폴더(`Downloads` 등)의 Markdown 파일 읽기 시 발생하던 `forbidden path` 에러 해결.
  - Rust 백엔드에 `read_text_file` (UTF-8 BOM 자동 제거 및 무손실 디코딩) 및 `read_dir_tree` (초고속 계층 트리 구성) 네이티브 커맨드 구현.
  - `tauri.conf.json` 및 `Cargo.toml`에 `assetProtocol`과 `protocol-asset` 기능을 설정하여 로컬 상대경로 이미지(`convertFileSrc`) 권한 활성화.
  - 프론트엔드 어댑터(`TauriAdapter`)가 네이티브 커맨드를 호출하도록 연결하여 로컬 모든 경로의 파일과 폴더를 100% 안정적으로 열람 가능하도록 수정.

### Added
- **FT-006 macOS 데스크톱 릴리즈 빌드 및 패키징 검증 완료**:
  - Tauri 2 릴리즈 최적화 번들링 실행 (`npm run tauri build`).
  - macOS 네이티브 애플리케이션 번들 생성: `src-tauri/target/release/bundle/macos/MDGlance.app` (**4.57 MiB** 초경량).
  - macOS 디스크 이미지 인스톨러 생성: `src-tauri/target/release/bundle/dmg/MDGlance_0.1.0_aarch64.dmg` (**2.13 MiB**).
  - 애플리케이션 바이너리 실행 무결성 확인.
  - (사용자 지침에 따라 맥북 버전 우선 완료, 타 OS 검증은 미실행 유지)

- **FT-005 테마, 검색 및 로컬 설정 복원 구현 완료**:
  - Light / Dark / System 반응형 테마 제어(`FR-005`):
    - 즉시 전환 토글, OS `prefers-color-scheme` 변경 실시간 추종.
    - `localStorage` 영구 보관 및 앱 시작 시 테마 자동 복원(`useTheme`).
  - 문서 내 텍스트 검색(`FR-009`):
    - `Cmd+F` / `Ctrl+F` 단축키 바인딩 및 플로팅 `SearchBar` 컴포넌트.
    - 실시간 텍스트 일치 항목 하이라이트(`<mark class="search-highlight">`), 매칭 카운트(`x / y`), 이전/다음 탐색(Enter, Shift+Enter, 화살표 버튼) 및 자동 스크롤 점프.
    - `ESC` 키로 검색 바 닫기 및 하이라이트 해제(`useSearch`).
  - 로컬 설정 영구 기억 및 복원(`FR-011`):
    - 최근 열린 다중 탭 목록(`tabs`), 활성 탭(`activeTabId`), 최근 폴더 경로(`currentFolder`), 사이드바/아웃라인 패널 상태 자동 저장 및 복원(`useSettings`).
  - 단위 테스트 6건 추가 및 전체 16/16 테스트 100% 통과 (`useTheme`, `useSettings`, `SearchBar`).

- **FT-004 Files/Outline 패널 및 모바일 반응형 레이아웃 구현 완료**:
  - `Outline` 컴포넌트(`FR-004`): 현재 Markdown 문서의 실시간 헤딩(h1~h6) 목록 렌더링, 헤딩 클릭 시 스무스 스크롤 점프 및 `IntersectionObserver` 기반 현재 활성 헤딩 추적.
  - 반응형 분기 및 슬라이드 드로어(`FR-003`, `FR-015`):
    - 데스크톱: 좌측 Files 패널(260px) 및 우측 Outline 패널(240px) 독립 토글 지원 (숨김 시 본문 폭 자동 확장).
    - 모바일(`<= 768px`): 상단 햄버거 메뉴 및 Outline 버튼을 통해 좌/우 터치 슬라이드 드로어(`Drawer`) 지원 및 배경 백드롭/ESC 닫기.
  - 집중 읽기 모드(Focus Mode, `FR-010`):
    - 상단 원클릭 포커스 버튼 및 단축키(`Alt+Z`) 지원.
    - 양측 패널 동시 숨김 및 본문 최대 너비 확장(980px) 쾌적한 전폭 읽기 환경 제공 (재실행 시 이전 패널 상태 원복).
  - `Outline` 컴포넌트 단위 테스트 3건 추가 및 100% 통과 (누적 10/10 테스트 통과).

- **FT-003 Markdown/GFM 렌더링, 코드 강조 및 상대경로 리소스 처리 완료**:
  - `MarkdownViewer` 컴포넌트(`react-markdown` + `remark-gfm`): 제목(h1~h6 자동 ID), GFM 표, 인용구, 목록, 읽기 전용 체크리스트(`FR-006`, `FR-014`).
  - `CodeBlock` 컴포넌트: Prism.js 기반 언어별 문법 강조(TypeScript, Rust, Bash, Python 등) 및 원클릭 복사(`Copy to Clipboard`) 기능(`FR-006`).
  - 상대경로 리소스 및 링크 분기(`FR-007`):
    - 상대경로 이미지 해석(`resolveRelativePath`) 및 Tauri `convertFileSrc` / Mock SVG 플레이스홀더 지원.
    - 외부 웹 링크(`http/https`): OS 기본 브라우저 위임(`adapter.openExternal`).
    - 로컬 `.md` 문서 링크: 앱 내 탭 열람 연동(`onOpenDocument`).
  - 유니코드 지원 헤딩 파서(`extractHeadings`) 및 상대경로 해석 유틸리티 단위 테스트 2건 추가 및 100% 통과.

- **FT-002 로컬 파일/폴더 접근, 다중 탭 및 임시 미리보기 코어 구현 완료**:
  - `useTabs` 훅: 다중 탭 상태 관리, 이미 열린 파일 중복 열림 방지 및 포커스 전환(`FR-012`), 단축키(`Cmd/Ctrl+W`) 탭 닫기.
  - 임시 미리보기 탭(Glance/Preview Tab) 코어 로직(`FR-013`):
    - 사이드바 단일 클릭 시 미리보기 탭으로 즉시 열람 및 다른 파일 클릭 시 기존 미리보기 탭 교체(Replace).
    - 사이드바 더블 클릭 또는 탭 내 더블클릭/고정 버튼을 통한 영구 탭 승격(Pin).
  - 상위 폴더 자동 로드 및 폴더 트리 탐색(`FR-001`, `FR-002`):
    - 단일 파일 열기 시 상위 디렉터리를 자동 계산(`getParentPath`)하여 Files 패널 트리에 폴더 계층 로드.
    - 폴더 선택 대화상자를 통한 임의 폴더 계층(`readDirectoryTree`) 탐색 지원.
  - 전용 UI 컴포넌트 분리: `src/components/TabBar/`, `src/components/Sidebar/`.
  - Vitest 기반 단위 테스트 슈트(`src/hooks/useTabs.test.ts`) 구축 및 5개 핵심 시나리오 100% 통과.

- **FT-001 크로스 플랫폼 개발환경 및 빌드 뼈대 구축 완료**:
  - Tauri 2 + React 19 + TypeScript + Vite 기반 프론트엔드/백엔드 뼈대 초기화.
  - 플랫폼 추상화 계층(`src/adapters/`): `MockAdapter`(초고속 브라우저 개발용) 및 `TauriAdapter`(데스크톱/모바일 네이티브 연동용) 구현.
  - 기본 레이아웃 및 토큰 스타일 구성: 3단 Split View(사이드바, 뷰어 본문, 목차 패널) 및 상단 다중 탭 바, 반응형 토글 구조.
  - Tauri 2 플러그인 연동: `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`, `@tauri-apps/plugin-opener`.
  - 데스크톱/모바일 스크립트 추가: `scripts/dev-browser.sh`, `scripts/build-desktop.sh`, `scripts/build-mobile.sh`.
  - macOS 데스크톱 실행 바이너리 빌드 확인 (`src-tauri/target/debug/mdglance`, 33MB).
  - iOS 모바일 빌드 타깃 및 Xcode 프로젝트(`src-tauri/gen/apple/mdglance.xcodeproj`) 생성 확인.

### Planned
- v0.1: Windows 데스크톱 포터블 패키징, iOS/Android 모바일 심층 구동 검증 (사용자 승인 시 진행).
- v0.2: macOS Finder Quick Look 네이티브 확장, Windows 정밀 인스톨러/포터블, 모바일 공유 시트 연동, UI/기능 세분화.
