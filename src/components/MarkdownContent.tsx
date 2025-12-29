import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import remarkGfm from "remark-gfm";
import { Copy, Check } from "lucide-react";
import { useState } from "react";

interface MarkdownContentProps {
  content: string;
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code({ node, inline, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || "");
          const language = match ? match[1] : "";
          const codeString = String(children).replace(/\n$/, "");

          if (!inline && match) {
            return (
              <CodeBlock language={language} code={codeString} {...props} />
            );
          }

          return (
            <code
              className="px-1.5 py-0.5 bg-[#1a1a1a] border border-[#333] text-[#e5e5e5] text-xs font-mono"
              {...props}
            >
              {children}
            </code>
          );
        },
        pre({ children }) {
          return <>{children}</>;
        },
        p({ children }) {
          return <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>;
        },
        h1({ children }) {
          return (
            <h1 className="text-lg font-bold mb-3 mt-4 first:mt-0 uppercase tracking-wide border-b border-[#333] pb-2">
              {children}
            </h1>
          );
        },
        h2({ children }) {
          return (
            <h2 className="text-base font-bold mb-3 mt-4 first:mt-0 uppercase tracking-wide">
              {children}
            </h2>
          );
        },
        h3({ children }) {
          return (
            <h3 className="text-sm font-bold mb-2 mt-3 first:mt-0 uppercase tracking-wide">
              {children}
            </h3>
          );
        },
        ul({ children }) {
          return <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>;
        },
        ol({ children }) {
          return <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>;
        },
        li({ children }) {
          return <li className="text-sm">{children}</li>;
        },
        blockquote({ children }) {
          return (
            <blockquote className="border-l-2 border-[#666] pl-4 my-3 text-[#999] italic">
              {children}
            </blockquote>
          );
        },
        a({ href, children }) {
          return (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline hover:text-[#ccc] transition-colors"
            >
              {children}
            </a>
          );
        },
        table({ children }) {
          return (
            <div className="overflow-x-auto my-4">
              <table className="min-w-full border border-[#333]">
                {children}
              </table>
            </div>
          );
        },
        thead({ children }) {
          return <thead className="bg-[#1a1a1a]">{children}</thead>;
        },
        tbody({ children }) {
          return <tbody>{children}</tbody>;
        },
        tr({ children }) {
          return <tr className="border-b border-[#333]">{children}</tr>;
        },
        th({ children }) {
          return (
            <th className="px-4 py-2 text-left text-xs font-mono uppercase tracking-wide border-r border-[#333] last:border-r-0">
              {children}
            </th>
          );
        },
        td({ children }) {
          return (
            <td className="px-4 py-2 text-sm border-r border-[#333] last:border-r-0">
              {children}
            </td>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

interface CodeBlockProps {
  language: string;
  code: string;
}

function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 border border-[#333] bg-black overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#0a0a0a] border-b border-[#333]">
        <span className="text-xs font-mono uppercase tracking-wide text-[#666]">
          {language || "code"}
        </span>
        <button
          onClick={handleCopy}
          className="p-1 hover:bg-[#222] transition-colors border border-transparent hover:border-[#333] flex items-center gap-2 text-xs font-mono uppercase tracking-wide text-[#666] hover:text-white"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3" />
              COPIED
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              COPY
            </>
          )}
        </button>
      </div>

      {/* Code */}
      <SyntaxHighlighter
        language={language}
        style={atomDark}
        customStyle={{
          margin: 0,
          padding: "1rem",
          background: "#000",
          fontSize: "0.75rem",
          lineHeight: "1.5",
        }}
        codeTagProps={{
          style: {
            fontFamily: '"JetBrains Mono", "Geist Mono", monospace',
          },
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
