# PromptKit Behaviors Spreadsheet

Wang Memo Method, Step 5 (Verification & Hardening).  
Build under test: `npm run build` static output served locally.  
Browsers: Chromium desktop **1280×800** and mobile **390×844**.  
Date: 2026-12-27

Launch bar: every row must be `Pass`.

| ID | Behavior | Viewport | Result | Evidence |
| --- | --- | --- | --- | --- |
| H01 | Homepage renders the 3D hero canvas, six tool cards, and 3D perspective tilt on hover | Desktop 1280×800 | Pass | 6 cards, canvas painted, hover produced `matrix3d(...)` tilt |
| H02 | Token Counter updates words/chars/tokens, lists GPT-4o, GPT-4.1, o3-mini, Claude 3.7 Sonnet, Haiku, Gemini 2.5 Pro/Flash, Grok 3 and Grok 3 Mini, slider changes output tokens, Copy Summary copies the table | Desktop 1280×800 | Pass | 8 words, 14 estimated tokens, 9 model rows, output slider 512, clipboard summary copied |
| H03 | RAG Chunker splits pasted markdown into color-coded chunks with index and token count, and exports JSON | Desktop 1280×800 | Pass | Paragraph mode 3 chunks, heading mode 3 chunks, JSON export length matched |
| H04 | JSON Validator reports exact line/column errors, Auto-Fix repairs fences/trailing commas/single quotes, Pretty-Print and Minify work | Desktop 1280×800 | Pass | Invalid at line 4, column 1; auto-fix yielded Valid JSON; minify `{"ok":true,"n":1}` |
| H05 | CSV to JSONL maps system/user/assistant, previews OpenAI and Anthropic lines, downloads `.jsonl` | Desktop 1280×800 | Pass | 2 preview lines, OpenAI `messages` payload, Anthropic `system` field, download `promptkit-finetune.jsonl` |
| H06 | MCP Config Generator live-previews Cursor JSON, Codex TOML, Claude Code HTTP (`type: http`), and Gemini CLI `httpUrl`, with stdio fields hidden in HTTP mode | Desktop 1280×800 | Pass | Codex file `config.toml`, Gemini `httpUrl`, stdio hidden, HTTP URL visible |
| H07 | Prompt Diff highlights added/removed lines, reports token delta, and Compress Prompt shows before/after savings | Desktop 1280×800 | Pass | Delta `+2 tokens`, added/removed classes present, saved 3 tokens (25%) |
| H08 | Every tool page includes a Continue with bar linking to the other five tools | Desktop 1280×800 | Pass | 5 continue links on the prompt-diff page |
| H09 | Static build serves `sitemap.xml` with `/` and all six tool routes, plus `robots.txt` pointing at the sitemap | HTTP | Pass | `/sitemap.xml` 200, `/robots.txt` 200 |
| H10 | Each tool page has title, meta description, canonical URL, Open Graph, Twitter Card, and SoftwareApplication JSON-LD | Desktop 1280×800 | Pass | 6/6 tool pages |
| H11 | Homepage and all six tools remain usable at mobile width with no horizontal overflow; token counting still works | Mobile 390×844 | Pass | All routes `scrollWidth` within viewport; mobile token estimate > 0 |
| H12 | Continue with bar navigates from RAG Chunker to JSON Validator on mobile | Mobile 390×844 | Pass | Landed on `/tools/json-validator` |
| H13 | Tool pages make no third-party network requests while calculating | Desktop 1280×800 | Pass | No off-origin requests during token count and JSON validation |

## Build

```
astro build
output: static
8 page(s) built
Complete
```

Zero build errors. Generated routes: `/`, six `/tools/*` pages, `/sitemap.xml`, `/robots.txt`, `/404.html`.

## Notes

- Token counts are local estimates, labeled in the UI.
- API prices are published list prices per 1M tokens and can change.
- All 13 hardening rows passed after the tilt-animation and MCP `hidden` field fixes.
