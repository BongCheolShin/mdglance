import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { AlertCircle, Copy, Check } from 'lucide-react';

interface MermaidBlockProps {
  code: string;
}

export const MermaidBlock: React.FC<MermaidBlockProps> = React.memo(({ code }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgHtml, setSvgHtml] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const idRef = useRef(`mermaid_${Math.random().toString(36).substring(2, 10)}`);

  useEffect(() => {
    let isMounted = true;

    const renderChart = async () => {
      const cleanCode = code.trim();
      if (!cleanCode) {
        if (isMounted) {
          setSvgHtml('');
          setError(null);
        }
        return;
      }

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: isDark ? 'dark' : 'default',
          fontFamily: 'var(--font-sans)',
          suppressErrorRendering: true,
        });

        // 이전 렌더 잔여 요소 정리
        const oldElement = document.getElementById(idRef.current);
        if (oldElement) {
          oldElement.remove();
        }

        const renderId = `${idRef.current}_${Date.now().toString(36)}`;
        const { svg } = await mermaid.render(renderId, cleanCode);

        if (isMounted) {
          setSvgHtml(svg);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) {
          console.warn('Mermaid render error:', err);
          const msg = err?.message || String(err);
          setError(msg);
          setSvgHtml('');
        }
      }
    };

    renderChart();

    // 테마 변경(data-theme) 실시간 감지
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
          renderChart();
          break;
        }
      }
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => {
      isMounted = false;
      observer.disconnect();
    };
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (error) {
    return (
      <div className="mermaid-error-container" role="alert">
        <div className="mermaid-error-header">
          <span className="mermaid-error-title">
            <AlertCircle size={14} className="mermaid-error-icon" />
            Mermaid 문법 오류
          </span>
          <button
            type="button"
            className="copy-code-btn"
            onClick={handleCopy}
            title="원본 코드 복사"
            aria-label="원본 코드 복사"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? '복사됨' : '복사'}</span>
          </button>
        </div>
        <div className="mermaid-error-message">{error}</div>
        <pre className="mermaid-raw-code">
          <code>{code}</code>
        </pre>
      </div>
    );
  }

  return (
    <div className="mermaid-wrapper" ref={containerRef}>
      <div
        className="mermaid-svg-container"
        dangerouslySetInnerHTML={{ __html: svgHtml }}
      />
    </div>
  );
});

MermaidBlock.displayName = 'MermaidBlock';
