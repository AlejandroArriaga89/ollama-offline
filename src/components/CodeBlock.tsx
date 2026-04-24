import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { motion } from 'framer-motion';

interface CodeBlockProps {
  language?: string;
  children: string;
}

export function CodeBlock({ language = 'text', children }: CodeBlockProps) {
  const cleanCode = children.replace(/\n$/, '');

  return (
    <div className="relative group my-2 rounded-2xl overflow-hidden border border-black/5 dark:border-white/5 shadow-ios dark:shadow-ios-dark transition-colors">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0c0c0e] border-b border-[#1c1c1e]">
        <span className="text-[13px] text-[#98989d] font-mono">{language}</span>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => navigator.clipboard.writeText(cleanCode)}
          className="opacity-0 group-hover:opacity-100 text-[13px] text-[#98989d] hover:text-white transition-all px-3 py-1.5 rounded-lg hover:bg-[#2c2c2e]"
          title="Copiar"
        >
          Copiar
        </motion.button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{
          margin: 0,
          borderRadius: '0 0 1rem 1rem',
          padding: '1rem 1.25rem',
          fontSize: '0.8125rem',
          lineHeight: '1.6',
          background: '#0c0c0e',
          fontFamily: '"Fira Code", monospace',
          fontVariantLigatures: 'contextual',
        }}
        showLineNumbers={true}
        lineNumberStyle={{
          color: '#3a3a3c',
          minWidth: '2.5em',
          paddingRight: '1em',
        }}
      >
        {cleanCode}
      </SyntaxHighlighter>
    </div>
  );
}
