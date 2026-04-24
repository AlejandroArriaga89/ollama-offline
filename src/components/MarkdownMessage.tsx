import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';

interface MarkdownMessageProps {
  content: string;
  isUser: boolean;
}

export function MarkdownMessage({ content, isUser }: MarkdownMessageProps) {
  const processedContent = content.replace(/->/g, '→');

  return (
    <div className={`prose prose-sm max-w-none ${isUser ? 'prose-invert' : ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre: ({ children }) => (
            <pre className="m-0 p-0 bg-transparent">{children}</pre>
          ),
          code: ({ className, children }) => {
            const isInline = !className;
            if (isInline) {
              return (
                <code className={`font-mono px-1.5 py-0.5 rounded-md text-[13px] ${
                  isUser
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-200 dark:bg-[#2c2c2e] text-gray-800 dark:text-[#e5e5e7]'
                }`}
                >
                  {children}
                </code>
              );
            }
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : 'text';
            const codeString = String(children).replace(/\n$/, '');
            return <CodeBlock language={language}>{codeString}</CodeBlock>;
          },
          h1: ({ children }) => (
            <h1 className="text-lg font-bold my-3 border-b border-black/10 dark:border-white/10 pb-1 text-gray-900 dark:text-white transition-colors">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-bold my-2 text-gray-900 dark:text-white transition-colors">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-bold my-2 text-gray-900 dark:text-white transition-colors">{children}</h3>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline ${isUser ? 'text-blue-200' : 'text-ios-blue'}`}
            >
              {children}
            </a>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>
          ),
          blockquote: ({ children }) => (
            <blockquote
              className={`border-l-4 pl-3 my-2 italic ${
                isUser ? 'border-blue-300/50' : 'border-gray-300 dark:border-[#98989d]/50'
              } text-gray-700 dark:text-gray-300`}
            >
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-2">
              <table className="min-w-full text-sm border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-gray-100 dark:bg-[#1c1c1e] transition-colors">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="border border-gray-200 dark:border-[#2c2c2e] px-3 py-1.5 text-left font-semibold text-gray-900 dark:text-[#e5e5e7] transition-colors">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border border-gray-200 dark:border-[#2c2c2e] px-3 py-1.5 text-gray-800 dark:text-[#e5e5e7] transition-colors">{children}</td>
          ),
          hr: () => (
            <hr
              className={`my-4 border-t ${
                isUser ? 'border-white/20' : 'border-gray-200 dark:border-[#2c2c2e]'
              }`}
            />
          ),
          p: ({ children }) => (
            <p className="my-1.5 leading-relaxed">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-900 dark:text-white transition-colors">{children}</strong>
          ),
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
}
