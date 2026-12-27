export type Tool = {
  slug: string;
  href: string;
  name: string;
  short: string;
  blurb: string;
  color: string;
  mapId: string;
};

export const TOOLS: Tool[] = [
  {
    slug: 'token-counter',
    href: '/tools/token-counter',
    name: 'Token Counter',
    short: 'Tokens',
    blurb: 'Estimate tokens and compare input and output API cost across major models.',
    color: '#4F46E5',
    mapId: 'tokens',
  },
  {
    slug: 'rag-chunker',
    href: '/tools/rag-chunker',
    name: 'RAG Chunker',
    short: 'Chunker',
    blurb: 'Split text and markdown into overlapping chunks for retrieval pipelines.',
    color: '#06B6D4',
    mapId: 'rag',
  },
  {
    slug: 'json-validator',
    href: '/tools/json-validator',
    name: 'JSON Validator',
    short: 'JSON',
    blurb: 'Validate, repair common LLM JSON issues, pretty-print, and minify.',
    color: '#10B981',
    mapId: 'json',
  },
  {
    slug: 'csv-to-jsonl',
    href: '/tools/csv-to-jsonl',
    name: 'CSV to JSONL',
    short: 'JSONL',
    blurb: 'Map CSV columns to chat roles and download fine-tuning JSONL.',
    color: '#8B5CF6',
    mapId: 'csv',
  },
  {
    slug: 'mcp-config',
    href: '/tools/mcp-config',
    name: 'MCP Config',
    short: 'MCP',
    blurb: 'Generate Cursor, Claude Code, Codex, and Gemini CLI server configs.',
    color: '#F59E0B',
    mapId: 'mcp',
  },
  {
    slug: 'prompt-diff',
    href: '/tools/prompt-diff',
    name: 'Prompt Diff',
    short: 'Diff',
    blurb: 'Compare two prompts, measure token delta, and compress filler locally.',
    color: '#F43F5E',
    mapId: 'diff',
  },
  {
    slug: 'prompt-security',
    href: '/tools/prompt-security',
    name: 'Prompt Security',
    short: 'Security',
    blurb: 'Scan prompts for injection, PII, leaked secrets, and missing guardrails.',
    color: '#0EA5E9',
    mapId: 'security',
  },
  {
    slug: 'cache-roi',
    href: '/tools/cache-roi',
    name: 'Cache ROI',
    short: 'Cache',
    blurb: 'Estimate monthly and annual savings from prompt caching across major models.',
    color: '#84CC16',
    mapId: 'cache',
  },
];

export const SITE = {
  name: 'PromptKit',
  url: 'https://promptkit-humeras-projects.vercel.app',
  tagline: 'Local AI developer tools that never leave your browser.',
};
