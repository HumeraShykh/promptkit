# PromptKit — One-Page Memo

**Status:** Confirmed v1 scope  
**Method:** Wang Memo Method (`wang-memo-method`)  
**Date:** 2026-12-27

## What it is

PromptKit is a blazing-fast, PagiTools-inspired **100% local in-browser** toolkit for AI and LLM developers. Six dedicated, SEO-optimized tools run entirely on the visitor’s device: no account, no upload, no server round-trip for the work itself.

## Who it is for

A working name for the primary user: **Maya Chen**, an independent AI engineer who ships RAG apps, fine-tunes chat models, and wires MCP servers into Cursor, Claude Code, Codex, and Gemini CLI. She needs token math, chunking, JSON cleanup, CSV conversion, config generation, and prompt comparison without pasting proprietary text into a random SaaS.

## What it is not

- Not a hosted LLM playground, chatbot, or API proxy.
- Not a 30-tool kitchen sink. v1 is exactly six tools.
- Not an account system, billing product, or cloud storage.
- Not a claim of official tokenizer parity with every vendor. Token counts are local estimates, labeled as such.
- Not a live price oracle. API cost figures use published list prices and are marked as estimates.

## What done looks like

A static Astro 5 site that:

1. Loads instantly, with dedicated routes for each tool.
2. Completes every core job in the browser: count, chunk, validate, convert, generate, diff/compress.
3. Lets Maya copy or download the result in one click.
4. Flows her to the next tool via a PagiTools-style **Continue with…** bar.
5. Ships `sitemap.xml`, `robots.txt`, per-page SEO tags, and Vercel-ready config.
6. Feels memorable: a lightweight 3D hero, 3D tilt tool cards, and a first useful result in seconds.

## Smallest version that proves it

Six static routes, each with one complete local workflow, plus a homepage that makes the six jobs obvious. If Maya can paste text, get a correct local result, and copy it without creating an account, the proof holds.

## Confirmed v1 features (build only these)

| Route | Tool | Core job |
| --- | --- | --- |
| `/tools/token-counter` | Token Counter & API Cost Calculator | Real-time word/char/token estimates, side-by-side input/output cost table for OpenAI (GPT-4o, GPT-4.1, o3-mini), Anthropic (Claude 3.7 Sonnet, Haiku), Google (Gemini 2.5 Pro/Flash), and xAI (Grok 3 / Grok 3 Mini), output-token slider, 1-click Copy Summary |
| `/tools/rag-chunker` | RAG Document Chunker | Paste or drop `.txt`/`.md`, chunk size (chars or estimated tokens), overlap, separator mode (paragraph / sentence / markdown headings), color-coded live chunks with index + token count, export JSON or Markdown |
| `/tools/json-validator` | JSON & Structured-Output Validator / Formatter | Validate with exact line/column error highlighting, 1-click Auto-Fix Common LLM JSON Issues (strip markdown fences, trailing commas, single quotes), Pretty-Print, Minify, Copy/Download |
| `/tools/csv-to-jsonl` | CSV to JSONL Fine-Tuning Converter | Paste or upload CSV, map columns to `system` / `user` / `assistant`, preview live JSONL (OpenAI & Anthropic fine-tuning format), download `.jsonl` locally |
| `/tools/mcp-config` | MCP Config Generator | Visual builder for Cursor, Claude Code, Codex, and Gemini CLI (command, args, env vars, stdio/http), live syntax-highlighted JSON/TOML preview, Copy and Download |
| `/tools/prompt-diff` | Prompt Diff & Compressor | Side-by-side line/word diff, token delta, 1-click Compress Prompt that strips redundant whitespace/filler while preserving meaning, before/after token savings |

## Out of scope for v1

Extra tools, user accounts, cloud sync, server-side conversion, paid tiers, live tokenizer WASM bundles, and any feature not listed above.

## Hardening bar

Launch requires a Behaviors Spreadsheet of 12+ rows, each verified `Pass` in a real browser on desktop (1280×800) and mobile (390×844), saved as `HARDENING.md`.
