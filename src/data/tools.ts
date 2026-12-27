export type Tool = {
  slug: string;
  href: string;
  name: string;
  short: string;
  blurb: string;
};

export const TOOLS: Tool[] = [
  {
    slug: 'token-counter',
    href: '/tools/token-counter',
    name: 'Token Counter',
    short: 'Tokens',
    blurb: 'Estimate tokens and compare input and output API cost across major models.',
  },
  {
    slug: 'rag-chunker',
    href: '/tools/rag-chunker',
    name: 'RAG Chunker',
    short: 'Chunker',
    blurb: 'Split text and markdown into overlapping chunks for retrieval pipelines.',
  },
  {
    slug: 'json-validator',
    href: '/tools/json-validator',
    name: 'JSON Validator',
    short: 'JSON',
    blurb: 'Validate, repair common LLM JSON issues, pretty-print, and minify.',
  },
  {
    slug: 'csv-to-jsonl',
    href: '/tools/csv-to-jsonl',
    name: 'CSV to JSONL',
    short: 'JSONL',
    blurb: 'Map CSV columns to chat roles and download fine-tuning JSONL.',
  },
  {
    slug: 'mcp-config',
    href: '/tools/mcp-config',
    name: 'MCP Config',
    short: 'MCP',
    blurb: 'Generate Cursor, Claude Code, Codex, and Gemini CLI server configs.',
  },
  {
    slug: 'prompt-diff',
    href: '/tools/prompt-diff',
    name: 'Prompt Diff',
    short: 'Diff',
    blurb: 'Compare two prompts, measure token delta, and compress filler locally.',
  },
];

export const SITE = {
  name: 'PromptKit',
  url: 'https://promptkit-humeras-projects.vercel.app',
  tagline: 'Local AI developer tools that never leave your browser.',
};
