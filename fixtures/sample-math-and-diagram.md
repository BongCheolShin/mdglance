---
title: KaTeX 수식 및 Mermaid 다이어그램 검증 샘플
project: mdglance
doc_type: verification-sample
created_at: 2026-11-12
version: 0.1.0
status: active
---

# KaTeX 수식 및 Mermaid 다이어그램 종합 검증

이 문서는 **MDGlance v0.1**에 탑재된 **LaTeX / KaTeX 수식 엔진**과 **Mermaid 다이어그램 엔진**의 시각적 렌더링을 확인하기 위한 샘플입니다.

---

## 1. LaTeX / KaTeX 수식 렌더링

### 1.1 인라인 수식 (Inline Math)
- 아인슈타인의 질량-에너지 등가 공식: $E = mc^2$
- 피타고라스 정리: $a^2 + b^2 = c^2$
- 맥스웰 방정식의 유도: $\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}$ 및 $\nabla \times \mathbf{B} = \mu_0 \left( \mathbf{J} + \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t} \right)$

### 1.2 블록 수식 (Display / Block Math)

**오일러의 등식 (Euler's Identity):**

$$
e^{i\pi} + 1 = 0
$$

**가우스 적분 (Gaussian Integral):**

$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$

**행렬 표현 (Matrix):**

$$
M = \begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}
$$

**복잡한 분수 및 시그마 합 (Summation):**

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}
$$

---

## 2. Mermaid 다이어그램 렌더링

### 2.1 플로우차트 (Flowchart)

```mermaid
flowchart TD
    Start([문서 열기]) --> CheckExt{확장자 검사}
    CheckExt -->| .md 파일 | ReadNative[Rust 네이티브 읽기]
    CheckExt -->| 기타 파일 | Alert[지원하지 않는 포맷]
    ReadNative --> ParseFrontmatter[Frontmatter 파싱]
    ParseFrontmatter --> RenderTable[메타데이터 카드 표]
    ParseFrontmatter --> RenderBody[Markdown 본문 렌더링]
    RenderBody --> KaTeX[KaTeX 수식]
    RenderBody --> Mermaid[Mermaid 다이어그램]
    RenderBody --> Highlight[코드 하이라이팅]
    KaTeX --> Finish([화면 표시 완료])
    Mermaid --> Finish
    Highlight --> Finish
```

### 2.2 시퀀스 다이어그램 (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor User as 사용자
    participant OS as macOS 시스템
    participant Native as Rust Tauri
    participant WebView as React Viewer

    User->>OS: Cmd + P 입력 또는 파일 메뉴 클릭
    OS->>Native: 메뉴 이벤트 print_document
    Native->>WebView: emit menu-action print_document
    WebView->>Native: invoke print_window
    Native->>User: A4 전용 인쇄 / PDF 다이얼로그 표시
```

### 2.3 클래스 다이어그램 (Class Diagram)

```mermaid
classDiagram
    class MarkdownDocument {
        +String path
        +String content
        +List metadata
        +List headings
        +parseFrontmatter()
        +getWordCount()
    }
    class MarkdownViewer {
        +render()
        +handleLinkClick()
    }
    class MermaidBlock {
        +String code
        +renderSvg()
    }
    MarkdownViewer --> MarkdownDocument : 관찰
    MarkdownViewer --> MermaidBlock : 렌더링
```

---

## 3. 기능 점검 체크리스트
- [x] 최상단 메타데이터 표가 깔끔한 2열 카드로 표시되는지 확인
- [x] 수식이 찌그러짐 없이 고해상도 벡터 폰트로 표시되는지 확인
- [x] Mermaid 다이어그램이 브라우저 내에서 SVG로 선명하게 표시되는지 확인
- [x] 상단 메뉴의 **보기 > 테마 전환(`Cmd+T`)** 시 다크/라이트 테마에 맞추어 다이어그램 색상이 바뀌는지 확인
- [x] **`Cmd + P`**를 눌렀을 때 수식과 다이어그램이 A4 인쇄 미리보기에 잘 담기는지 확인
