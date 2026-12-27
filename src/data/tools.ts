export type Tool = {
  slug: string;
  href: string;
  name: string;
  short: string;
  blurb: string;
  accent: string;
};

export const TOOLS: Tool[] = [
  {
    slug: 'token-counter',
    href: '/tools/token-counter',
    name: 'Token Counter',
    short: 'Tokens & cost',
    blurb: 'Estimate tokens and compare input/output API cost across major models.',
    accent: '#22d3ee',
  },
  {
    slug: 'rag-chunker',
    href: '/tools/rag-chunker',
    name: 'RAG Chunker',
    short: 'Chunk docs',
    blurb: 'Split .txt and .md files into overlapping chunks for retrieval pipelines.',
    accent: '#a78bfa',
  },
  {
    slug: 'json-validator',
    href: '/tools/json-validator',
    name: 'JSON Validator',
    short: 'Fix JSON',
    blurb: 'Validate, auto-fix common LLM JSON issues, pretty-print, and minify.',
    accent: '#34d399',
  },
  {
    slug: 'csv-to-jsonl',
    href: '/tools/csv-to-jsonl',
    name: 'CSV to JSONL',
    short: 'Fine-tune',
    blurb: 'Map CSV columns to chat roles and download OpenAI or Anthropic JSONL.',
    accent: '#fbbf24',
  },
  {
    slug: 'mcp-config',
    href: '/tools/mcp-config',
    name: 'MCP Config',
    short: 'MCP builder',
    blurb: 'Generate Cursor, Claude Code, Codex, and Gemini CLI MCP configs.',
    accent: '#fb7185',
  },
  {
    slug: 'prompt-diff',
    href: '/tools/prompt-diff',
    name: 'Prompt Diff',
    short: 'Diff & compress',
    blurb: 'Compare two prompts, count token delta, and compress filler locally.',
    accent: '#60a5fa',
  },
];

export const SITE = {
  name: 'PromptKit',
  url: 'https://promptkit.vercel.app',
  tagline: 'Local AI developer tools that never leave your browser.',
};
