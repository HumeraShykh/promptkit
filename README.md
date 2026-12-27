# PromptKit

Free, 100% local in-browser AI and LLM developer toolkit built with Astro 5.

PromptKit ships six dedicated tools. Every calculation, conversion, and export runs in the visitor’s browser.

## Tools

- [`/tools/token-counter`](/tools/token-counter) — Token Counter & API Cost Calculator
- [`/tools/rag-chunker`](/tools/rag-chunker) — RAG Document Chunker
- [`/tools/json-validator`](/tools/json-validator) — JSON & Structured-Output Validator
- [`/tools/csv-to-jsonl`](/tools/csv-to-jsonl) — CSV to JSONL Fine-Tuning Converter
- [`/tools/mcp-config`](/tools/mcp-config) — MCP Config Generator
- [`/tools/prompt-diff`](/tools/prompt-diff) — Prompt Diff & Compressor

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The static output lands in `dist/`. Vercel can deploy this repo with the included `vercel.json`.

## Scope

See [`MEMO.md`](MEMO.md) for the confirmed v1 memo and [`HARDENING.md`](HARDENING.md) for the verified behaviors spreadsheet.
