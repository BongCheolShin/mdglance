<p align="center">
  <img src="public/app-icon.png" alt="MDGlance Icon" width="96" />
</p>

<h1 align="center">MDGlance</h1>

<p align="center">
  <strong>로컬 Markdown(<code>.md</code>) 문서를 빠르고 쾌적하게 읽는 초경량 오프라인 크로스 플랫폼 뷰어</strong><br />
  A fast, ultra-lightweight, local-only &amp; read-only Markdown viewer built with Tauri 2, Rust, and React 19.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-v0.1.0-10b981?style=flat-square" alt="Version v0.1.0" />
  <img src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows-0d9488?style=flat-square" alt="Platform macOS | Windows" />
  <img src="https://img.shields.io/badge/Tauri-2.x-24c8db?style=flat-square" alt="Tauri 2" />
  <img src="https://img.shields.io/badge/React-19-61dafb?style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/Rust-Native%20I%2FO-dea584?style=flat-square" alt="Rust" />
  <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License" />
</p>

---

## 왜 MDGlance인가요?

Markdown 문서를 **편집하지 않고 빠르게 열어 읽기만** 하고 싶을 때, 무거운 IDE나 클라우드 노트 앱을 띄우는 대신 즉시 열리는 **읽기 전용 네이티브 뷰어**를 목표로 만들었습니다.

- **초경량 네이티브 패키징**: Tauri 2 + Rust 기반으로 Electron 대비 대폭 경량화된 설치 파일 (**Windows NSIS 3.97 MB**, **macOS DMG 5.02 MB**)
- **100% 오프라인 & 읽기 전용**: 클라우드 동기화·계정 로그인·원격 전송 없이 로컬 파일만 안전하게 열람하며, 원본 `.md` 파일을 절대 수정하지 않습니다.
- **즉시 탐색 경험**: Finder/탐색기에서 `.md` 파일을 더블클릭하거나 드래그 앤 드롭하면 상위 폴더 트리와 함께 즉시 열리며, 단일 인스턴스(Single Instance)로 기존 창에 탭으로 추가됩니다.

---

## 주요 기능

### 1. 탐색 및 멀티태스킹
- **OS 파일 연결 & Single Instance**: `.md`, `.markdown`, `.mdown`, `.mkdn` 파일 더블클릭 시 기존 창으로 포커스 이동 및 새 탭 열기
- **다중 탭 & 임시 미리보기 탭 (Glance Tab)**:
  - 사이드바 단일 클릭 → 임시 미리보기 탭으로 빠르게 훑어보기 (다른 파일 클릭 시 교체)
  - 더블 클릭 또는 핀 고정 → 영구 탭으로 유지, 이미 열린 파일은 중복 열기 없이 포커스 이동
- **3단 Split View & 집중 읽기 모드**: 좌측 `Files` 트리 패널과 우측 `Outline` 실시간 목차 패널을 각각 독립 토글 (`Alt + Z` 집중 읽기 모드, 모바일 뷰포트 슬라이드 드로어 지원)

### 2. 풍부한 오프라인 문서 렌더링
- **GFM (GitHub Flavored Markdown)**: 표, 취소선, 읽기 전용 체크리스트, 인용구
- **LaTeX / KaTeX 수식**: 인라인(`$...$`) 및 블록(`$$...$$`) 수식 오프라인 렌더링
- **Mermaid 다이어그램**: Flowchart, Sequence Diagram 등 `mermaid` 코드 블록을 SVG로 실시간 렌더링하고 다크/라이트 테마와 자동 동기화 (문법 오류 시 앱 크래시 없는 방어 UI)
- **YAML Frontmatter 메타데이터 카드**: 문서 최상단 YAML 헤더를 깔끔한 2열 속성 표로 표시
- **코드 블록 문법 강조 & 원클릭 복사**: Prism.js 기반 언어별 하이라이팅 및 클립보드 복사 버튼
- **로컬 상대경로 리소스 & 링크 분기**: 상대경로 이미지 안전 로딩, 로컬 `.md` 링크는 앱 내 탭 열기, 외부 `http/https` 링크는 OS 기본 브라우저 위임

### 3. 대용량 고속 검색 및 독서 편의성
- **크래시 없는 대용량 고속 검색 (`CSS.highlights`)**: DOM 노드를 변형하지 않는 CSS Custom Highlight API + 점진적 Range 등록 + 150ms 디바운스 + 1,000건 상한 + `ErrorBoundary`로 대용량 문서에서도 빠르고 안정적인 검색
- **실시간 1초 스마트 Live Reload**: 외부 편집기(VS Code, Obsidian 등)에서 저장 시 1초 간격 mtime 폴링 및 창 포커스 복귀 즉시 감지로 **스크롤 위치를 유지**한 채 자동 새로고침
- **본문 폰트 배율 조절 (80% ~ 200%)**: 단축키(`Cmd/Ctrl + +/-/0`), `Ctrl + Wheel`, 상태바 버튼 지원 및 로컬 영구 복원
- **전용 인쇄 & PDF 내보내기 (`Cmd/Ctrl + P`)**: 메뉴바·사이드바·탭바·상태바를 자동 숨기고 A4 고대비 본문만 깔끔하게 출력 (PDF 저장 시 기본 파일명에 마크다운 파일명 자동 반영)
- **하단 상태바 독서 통계**: 인코딩(`UTF-8`), 파일 크기, 공백 제외 글자 수, 단어 수, 예상 읽기 시간(한국어 분당 500자 기준), 폰트 배율 및 동기화 상태 표시

### 4. OS 네이티브 UI & 민트 테마
- **Light / Dark / System 테마**: 딥 옵시디언 민트(Dark 기본) / 소프트 민트 화이트(Light) 및 OS 테마 실시간 추종, 재실행 시 탭·폴더·패널·배율 상태 복원
- **Windows 11 정밀 통합**: DWM 타이틀바 테마 실시간 동기화, FOUC(초기 흰 화면 깜빡임) 차단, 테마 일체형 인앱 메뉴바(`Alt+F/V/H`), 커스텀 슬림 스크롤바, CRLF(`\r\n`) 및 한글 IME 단축키 대응
- **macOS 네이티브 메뉴바**: 한국어 메뉴바(`파일`, `편집`, `보기`, `도움말`) 및 `Cmd + C/V/A` 클립보드 연동

---

## 주요 단축키

| 기능 | macOS | Windows |
| --- | --- | --- |
| Markdown 파일 열기 | `Cmd + O` | `Ctrl + O` |
| 폴더 열기 (사이드바 로드) | `Cmd + Shift + O` | `Ctrl + Shift + O` |
| 현재 탭 닫기 / 모든 탭 닫기 | `Cmd + W` / `Cmd + Shift + W` | `Ctrl + W` / `Ctrl + Shift + W` |
| 문서 새로고침 | `Cmd + R` | `Ctrl + R` / `F5` |
| 인쇄 / PDF로 내보내기 | `Cmd + P` | `Ctrl + P` |
| 문서 내 텍스트 검색 | `Cmd + F` | `Ctrl + F` |
| Files / Outline 패널 토글 | `Cmd + 1` / `Cmd + 2` | `Ctrl + 1` / `Ctrl + 2` |
| 글자 크기 확대 / 축소 / 기본(100%) | `Cmd + +` / `-` / `0` | `Ctrl + +` / `-` / `0` |
| 집중 읽기 모드 (Focus Mode) | `Alt + Z` | `Alt + Z` |
| 전체 화면 토글 | `Ctrl + Cmd + F` | `F11` |
| 테마 전환 (Dark / Light / System) | `Cmd + T` | `Ctrl + T` |
| 사용법 및 단축키 도움말 | `F1` | `F1` |

---

## 아키텍처 개요

```mermaid
flowchart LR
    UI["React 19 + TypeScript UI<br/>TabBar / Sidebar / Viewer / Outline / StatusBar"]
    ADAPTER["Platform Adapter<br/>TauriAdapter / MockAdapter"]
    RUST["Tauri 2 + Rust Core<br/>read_text_file / read_dir_tree / set_window_theme / Single Instance"]
    OS["Local File System & OS<br/>macOS / Windows"]

    UI --> ADAPTER
    ADAPTER --> RUST
    RUST --> OS
```

### 기술 스택
- **Desktop Core**: Tauri 2, Rust (`edition = 2024`, LTO & strip 릴리즈 최적화)
- **Frontend**: React 19, TypeScript, Vite 8
- **Rendering**: `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `katex`, `mermaid`, `prismjs`, `lucide-react`
- **Testing**: Vitest 5, Testing Library (`jsdom`) — **14개 테스트 파일 / 42개 단위 테스트**

### 디렉터리 구조

```text
mdglance/
├── public/                 # 앱 아이콘 및 파비콘
├── fixtures/               # GFM, KaTeX, Mermaid, 상대경로 이미지 테스트 샘플 문서
├── scripts/                # 플랫폼별 개발/릴리즈 빌드 스크립트
├── src/
│   ├── adapters/           # 플랫폼 추상화 (TauriAdapter / MockAdapter)
│   ├── components/         # Viewer, Sidebar, Outline, TabBar, MenuBar, Search, StatusBar, Help
│   ├── hooks/              # useTabs, useMarkdown, useSearch, useTheme, useFontScale, useFileWatcher, useSettings
│   ├── styles/             # 디자인 토큰, 민트 테마, @media print 스타일
│   └── utils/              # Frontmatter 파서, 슬러그 생성기, 독서 통계 유틸
└── src-tauri/
    ├── src/                # Rust 네이티브 파일 I/O, 메뉴, DWM/테마 제어, Single Instance
    ├── icons/              # macOS/Windows/iOS/Android 전 규격 아이콘
    └── tauri.conf.json     # Tauri 2 앱 및 파일 연결 설정
```

---

## 개발 및 빌드 방법

### 사전 요구사항
- **Node.js** 20+ (`npm`)
- **Rust** toolchain (`rustup`, `cargo`)
- **macOS**: Xcode Command Line Tools
- **Windows**: Visual Studio C++ Build Tools, WebView2 Runtime

### 의존성 설치 및 실행

```bash
# 의존성 설치
npm install

# 웹 브라우저 단독 개발 모드 (MockAdapter)
npm run dev

# Tauri 데스크톱 개발 모드
npm run tauri dev
```

### 테스트 및 프로덕션 빌드

```bash
# 단위 테스트 실행 (Vitest 14개 파일, 42개 테스트)
npm test

# 프론트엔드 타입 체크 및 빌드
npm run build

# macOS 데스크톱 릴리즈 빌드
bash scripts/build-desktop.sh

# Windows x64 NSIS 인스톨러 빌드 (PowerShell)
powershell -ExecutionPolicy Bypass -File scripts/build-desktop.ps1
```

> 샘플 문서는 [`fixtures/`](fixtures/) 폴더에 포함되어 있어 GFM 표, 상대경로 이미지, KaTeX 수식, Mermaid 다이어그램을 바로 테스트할 수 있습니다.

---

## 로드맵

- **v0.1.0 (완료)**: macOS·Windows 데스크톱 정식 빌드 및 핵심 뷰어 기능 완성 (다중 탭, 임시 탭, GFM, KaTeX, Mermaid, Frontmatter 표, 대용량 검색, 폰트 줌, 1초 Live Reload, 인쇄/PDF, 독서 통계, OS 파일 연결)
- **v0.2 (예정)**:
  - Windows 무설치 포터블(Portable) 패키징 및 코드 서명
  - iOS / Android 모바일 공유 시트 및 스토리지 연동
  - 본문 서체·행간·최대 폭 사용자 커스터마이징
  - Standalone HTML 내보내기

> ※ macOS Finder Quick Look 확장은 프로토타입 검증 결과 macOS 샌드박스 환경의 WebKit 프로세스 차단 및 네이티브 텍스트 뷰 표 서식 한계로 제품 범위에서 제외하고 본 앱 완결형 경험에 집중하기로 결정했습니다.

---

## 라이선스

이 프로젝트는 [MIT License](LICENSE)를 따릅니다.
