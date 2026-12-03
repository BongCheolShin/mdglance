import { PlatformAdapter, FileEntry } from './types';

const SAMPLE_BASIC = `# MDGlance 기본 문서 테스트

MDGlance는 가볍고 빠른 크로스 플랫폼 로컬 Markdown 뷰어입니다.

## 주요 기능
- 단일 클릭 임시 미리보기 (Glance/Preview Tab)
- 다중 탭 열람 및 중복 열림 방지 (포커스 이동)
- 양방향 목차 네비게이션
- 다크/라이트 테마 즉시 전환

### 강조 및 텍스트 스타일
**굵은 글씨**, *기울임*, ~~취소선~~, \`인라인 코드\`가 모두 자연스럽게 렌더링됩니다.

> MDGlance는 로컬 파일을 절대 자동 수정하지 않는 순수 읽기 전용 뷰어입니다.

### 이미지 미리보기
상대경로 이미지 로딩 테스트:
![샘플 이미지](./images/sample.png)

### 링크 테스트
- 외부 웹 사이트: [GitHub 공식 홈페이지](https://github.com)
- 로컬 마크다운 문서 링크: [GFM 확장 기능 문서로 이동](./sample-gfm.md)
`;

const SAMPLE_GFM = `# GFM 확장 기능 테스트

GitHub Flavored Markdown(GFM)의 표, 체크리스트, 코드 문법 강조를 테스트합니다.

## 1. 지원 플랫폼 현황

| OS | 지원 상태 | 특이 사항 |
| :--- | :---: | :--- |
| macOS | 지원 | 데스크톱 MVP 및 QuickLook(v0.2) |
| Windows | 지원 | 데스크톱 MVP |
| iOS | 지원 | 모바일 뷰포트 / 터치 네비게이션 |
| Android | 지원 | 모바일 뷰포트 / SAF 연동 |

## 2. 할 일 목록 (Task List)
- [x] Tauri 2 크로스 플랫폼 환경 구축
- [x] 플랫폼 추상화 어댑터 설계
- [x] 파일 시스템, 다중 탭 및 임시 미리보기 코어
- [x] Markdown 렌더링 및 코드 강조 엔진

## 3. 코드 블록 및 문법 강조

\`\`\`typescript
interface TabItem {
  id: string;
  title: string;
  path: string;
  isPreview: boolean;
}

export function openTab(tab: TabItem): void {
  console.log("Opened tab:", tab.title);
}
\`\`\`

\`\`\`rust
fn main() {
    println!("Hello from MDGlance Rust backend!");
}
\`\`\`

\`\`\`bash
# MDGlance 실행 명령
npm run dev
\`\`\`
`;

const SAMPLE_NESTED = `# 중첩 하위 폴더 문서

하위 폴더(subfolder) 내의 Markdown 문서 탐색 및 상위 폴더 트리 연동 테스트용 문서입니다.

- 상위 폴더 자동 로드 검증
- 트리 계층 구조 표시 검증
`;

const MOCK_FILES: Record<string, string> = {
  '/fixtures/sample-basic.md': SAMPLE_BASIC,
  '/fixtures/sample-gfm.md': SAMPLE_GFM,
  '/fixtures/docs/nested-doc.md': SAMPLE_NESTED,
};

export class MockAdapter implements PlatformAdapter {
  platformName = 'mock' as const;
  isDesktop = true;
  isMobile = false;

  async openFileDialog(): Promise<string | null> {
    return '/fixtures/sample-basic.md';
  }

  async openFolderDialog(): Promise<string | null> {
    return '/fixtures';
  }

  async readFile(path: string): Promise<string> {
    if (MOCK_FILES[path]) {
      return MOCK_FILES[path];
    }
    for (const [key, val] of Object.entries(MOCK_FILES)) {
      if (path.endsWith(key) || key.endsWith(path)) {
        return val;
      }
    }
    return `# 파일 내용 없음\n\n지정된 경로(${path})의 모의 파일이 없습니다.`;
  }

  async readDirectory(_path: string): Promise<FileEntry[]> {
    return this.readDirectoryTree(_path, 1);
  }

  async readDirectoryTree(_path: string, _maxDepth: number = 3): Promise<FileEntry[]> {
    return [
      {
        name: 'sample-basic.md',
        path: '/fixtures/sample-basic.md',
        isDirectory: false,
      },
      {
        name: 'sample-gfm.md',
        path: '/fixtures/sample-gfm.md',
        isDirectory: false,
      },
      {
        name: 'docs',
        path: '/fixtures/docs',
        isDirectory: true,
        children: [
          {
            name: 'nested-doc.md',
            path: '/fixtures/docs/nested-doc.md',
            isDirectory: false,
          },
        ],
      },
      {
        name: 'images',
        path: '/fixtures/images',
        isDirectory: true,
        children: [
          {
            name: 'sample.png',
            path: '/fixtures/images/sample.png',
            isDirectory: false,
          },
        ],
      },
    ];
  }

  async openExternal(url: string): Promise<void> {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  getParentPath(path: string): string {
    const parts = path.split('/').filter(Boolean);
    if (parts.length <= 1) return '/';
    parts.pop();
    return '/' + parts.join('/');
  }

  convertAssetUrl(_absoluteFilePath: string): string {
    // Mock 플레이스홀더 SVG 이미지 반환
    return "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22300%22%20height%3D%22120%22%20viewBox%3D%220%200%20300%20120%22%3E%3Crect%20fill%3D%22%23e2e8f0%22%20width%3D%22300%22%20height%3D%22120%22%2F%3E%3Ctext%20fill%3D%22%23475569%22%20font-family%3D%22sans-serif%22%20font-size%3D%2214%22%20x%3D%2250%25%22%20y%3D%2250%25%22%20text-anchor%3D%22middle%22%20dominant-baseline%3D%22middle%22%3EMDGlance%20Sample%20Image%3C%2Ftext%3E%3C%2Fsvg%3E";
  }

  async getInitialFilePath(): Promise<string | null> {
    return null;
  }

  async getFileMetadata(path: string): Promise<{ size: number; mtimeMs: number } | null> {
    const content = MOCK_FILES[path] || '';
    const bytes = new TextEncoder().encode(content).length;
    return {
      size: bytes,
      mtimeMs: 1700000000000,
    };
  }
}
