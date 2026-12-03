import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { CodeBlock } from './CodeBlock';
import { MermaidBlock } from './MermaidBlock';
import { useMarkdown } from '../../hooks/useMarkdown';
import { createSlugTracker } from '../../utils/slug';
import { parseFrontmatter } from '../../utils/frontmatter';
import { adapter } from '../../adapters';
import { ExternalLink, FileText, Info } from 'lucide-react';

function getNodeText(node: React.ReactNode): string {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (React.isValidElement(node) && (node.props as any)?.children) {
    return getNodeText((node.props as any).children);
  }
  return '';
}

interface MarkdownViewerProps {
  content: string;
  docPath: string;
  onOpenDocument: (path: string) => void;
}

export const MarkdownViewer: React.FC<MarkdownViewerProps> = React.memo(({
  content,
  docPath,
  onOpenDocument,
}) => {
  const { metadata, body } = React.useMemo(() => parseFrontmatter(content), [content]);
  const { resolveImage, resolveDocLink } = useMarkdown(body, docPath);
  const tracker = createSlugTracker();

  const renderHeading = (level: 1 | 2 | 3 | 4 | 5 | 6, children: React.ReactNode, props: any) => {
    const text = getNodeText(children);
    const id = tracker(text);
    const Tag = `h${level}` as const;
    return (
      <Tag id={id} style={{ scrollMarginTop: 24 }} {...props}>
        {children}
      </Tag>
    );
  };

  return (
    <article className="markdown-body">
      {metadata && metadata.length > 0 && (
        <section className="frontmatter-card" aria-label="문서 메타데이터">
          <div className="frontmatter-header">
            <Info size={13} className="frontmatter-header-icon" />
            <span className="frontmatter-title">메타데이터</span>
            <span className="frontmatter-count">{metadata.length}</span>
          </div>
          <div className="frontmatter-table-wrapper">
            <table className="frontmatter-table">
              <tbody>
                {metadata.map(({ key, value }) => (
                  <tr key={key} className="frontmatter-row">
                    <th className="frontmatter-key" scope="row">
                      {key}
                    </th>
                    <td className="frontmatter-value">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false, errorColor: '#ef4444' }]]}
        components={{
          // Code Block / Inline Code / Mermaid
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match && !String(children).includes('\n');

            if (isInline) {
              return (
                <code className="inline-code" {...props}>
                  {children}
                </code>
              );
            }

            const lang = match ? match[1].toLowerCase() : '';
            const codeVal = String(children).replace(/\n$/, '');

            if (lang === 'mermaid') {
              return <MermaidBlock code={codeVal} />;
            }

            return (
              <CodeBlock
                language={lang}
                value={codeVal}
              />
            );
          },

          // Heading with Shared Slug Tracker
          h1: ({ children, ...props }) => renderHeading(1, children, props),
          h2: ({ children, ...props }) => renderHeading(2, children, props),
          h3: ({ children, ...props }) => renderHeading(3, children, props),
          h4: ({ children, ...props }) => renderHeading(4, children, props),
          h5: ({ children, ...props }) => renderHeading(5, children, props),
          h6: ({ children, ...props }) => renderHeading(6, children, props),

          // Links: Separate External vs Local .md Document
          a: ({ href, children, ...props }) => {
            if (!href) return <a {...props}>{children}</a>;

            const resolved = resolveDocLink(href);

            if (resolved.isExternal) {
              return (
                <a
                  href={href}
                  className="external-link"
                  onClick={(e) => {
                    e.preventDefault();
                    adapter.openExternal(href);
                  }}
                  title={`${href} (외부 브라우저에서 열기)`}
                  {...props}
                >
                  <span>{children}</span>
                  <ExternalLink size={12} className="link-ext-icon" />
                </a>
              );
            }

            // Local file link
            const isMd = /\.(md|markdown|mdown|mkdn|txt)$/i.test(resolved.path);
            return (
              <a
                href={resolved.path}
                className="local-doc-link"
                onClick={(e) => {
                  e.preventDefault();
                  if (isMd) {
                    onOpenDocument(resolved.path);
                  }
                }}
                title={`${resolved.path} (MDGlance에서 열기)`}
                {...props}
              >
                {isMd && <FileText size={12} className="link-doc-icon" />}
                <span>{children}</span>
              </a>
            );
          },

          // Relative & External Image Support
          img: ({ src, alt, ...props }) => {
            if (!src) return null;
            const resolvedSrc = resolveImage(src);

            return (
              <figure className="markdown-image-wrapper">
                <img
                  src={resolvedSrc}
                  alt={alt || ''}
                  className="markdown-image"
                  loading="lazy"
                  onError={(e) => {
                    // Broken image fallback
                    const target = e.currentTarget;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent && !parent.querySelector('.image-fallback')) {
                      const fallback = document.createElement('div');
                      fallback.className = 'image-fallback';
                      fallback.innerHTML = `<span>⚠️ 이미지를 불러올 수 없습니다: <code>${src}</code></span>`;
                      parent.appendChild(fallback);
                    }
                  }}
                  {...props}
                />
                {alt && <figcaption className="image-caption">{alt}</figcaption>}
              </figure>
            );
          },

          // GFM Table
          table: ({ children, ...props }) => (
            <div className="table-wrapper">
              <table {...props}>{children}</table>
            </div>
          ),

          // Readonly Checkboxes (FR-014)
          input: ({ type, checked, ...props }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  disabled
                  readOnly
                  className="task-list-checkbox"
                  {...props}
                />
              );
            }
            return <input type={type} {...props} />;
          },
        }}
      >
        {body}
      </ReactMarkdown>
    </article>
  );
});

MarkdownViewer.displayName = 'MarkdownViewer';
