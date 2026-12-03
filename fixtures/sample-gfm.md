---
title: MDGlance GFM 및 코드블록 검증 샘플
project: mdglance
doc_type: fixture
---

# GFM 및 고급 블록 검증

GitHub Flavored Markdown(GFM) 확장 기능과 코드 문법 강조(Syntax Highlighting)를 검증합니다.

## 1. GFM 표 (Tables)

| 기능 ID | 항목 이름 | 플랫폼 | 지원 상태 |
| :--- | :--- | :---: | ---: |
| FR-001 | 파일 열기 | 공통 | 확정 |
| FR-006 | GFM 렌더링 | 공통 | 확정 |
| FR-012 | macOS Quick Look | macOS | 확정 |

---

## 2. 작업 목록 (Task Lists) 및 취소선

- [x] ~~이전 기획 문서 검토 완료~~
- [x] `.gitignore` 및 `fixtures/` 샘플 생성
- [ ] FT-001 Tauri 프로젝트 초기화
- [ ] 문법 강조 및 코드 복사 기능 검증

---

## 3. 코드 블록 및 문법 강조 (Syntax Highlighting)

### TypeScript 코드 블록
```typescript
interface DocumentViewerProps {
  filePath: string;
  theme: 'light' | 'dark' | 'system';
  isOutlineVisible: boolean;
}

export const renderMarkdown = (content: string): JSX.Element => {
  console.log("Rendering markdown with length:", content.length);
  return <div className="markdown-body">{/* rendered nodes */}</div>;
};
```

### Python 코드 블록
```python
def check_file_path(path: str) -> bool:
    """로컬 Markdown 파일 경로의 유효성을 검사합니다."""
    return path.endswith(".md") or path.endswith(".markdown")
```

### Shell 명령어 블록
```bash
# MDGlance 실행 명령
cargo tauri dev
```

---

[기본 문법 샘플로 돌아가기](./sample-basic.md)
