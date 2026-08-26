# JSON Lines Parser — Node.js Challenge

## Overview

A small, production-quality Node.js application that parses [JSON Lines](https://jsonlines.org/) (JSONL) input line by line. Malformed records are captured as structured errors; valid records are never lost because of a later invalid line.

---

## Project Structure

```
Backend/
├── src/
│   ├── parser/
│   │   └── jsonlParser.js   ← Core parser (pure function, no I/O)
│   └── index.js             ← CLI entry point (I/O only)
├── tests/
│   └── jsonlParser.test.js  ← Jest regression suite (36 tests)
├── sample/
│   └── input.jsonl          ← Demo file exercising all scenarios
├── .gitignore
├── README.md
├── prompt.md
└── package.json
```

---

## Installation

```bash
cd Backend
npm install
```

---

## Usage

### Parse a JSONL file

```bash
node src/index.js sample/input.jsonl
```

### Pipe from stdin

```bash
echo '{"name":"test"}' | node src/index.js -
# or omit the dash — no argument also reads stdin
cat sample/input.jsonl | node src/index.js
```

### Demo shortcut

```bash
npm start   # runs: node src/index.js sample/input.jsonl
```

### Example output

```json
{
  "ok": [
    { "id": 1, "name": "Alice", "role": "admin" },
    { "id": 2, "name": "Bob",   "role": "user"  }
  ],
  "errors": [
    { "line": 5, "message": "Expected double-quoted property name in JSON at position 33" },
    { "line": 6, "message": "Expected property name or '}' in JSON at position 1" }
  ]
}
```

---

## Parser API

```js
const { parseJsonLines } = require('./src/parser/jsonlParser');

const result = parseJsonLines(myJsonlString);
// result.ok     — array of successfully parsed values
// result.errors — array of { line: Number, message: String }
```

### Behaviour contract

| Input type | Result |
|---|---|
| Valid JSON line | Pushed to `ok` |
| Blank / whitespace-only line | Silently skipped (not an error) |
| Malformed JSON | `{ line, message }` pushed to `errors`; parsing continues |
| Trailing comma (`{"a":1,}`) | Treated as invalid; error recorded |
| Empty string | `{ ok: [], errors: [] }` |
| Non-string (null, undefined) | `{ ok: [], errors: [] }` — guarded silently |
| Windows `\r\n` line endings | Handled correctly |

Line numbers in `errors` are **1-based**.

---

## Architecture & Design Decisions

### Pure function parser
`parseJsonLines` has no side effects. It receives a string and returns a plain object. This makes it trivially unit-testable and reusable outside the CLI.

### Native `JSON.parse` only
No third-party JSON library is used. V8's built-in `JSON.parse` correctly rejects trailing commas, satisfying the requirement without extra code or dependencies.

### Per-line `try/catch`
The entire parsing loop is structured so that each line's `try/catch` is independent. An exception on line N never influences lines N+1…N+k. The `ok` array is append-only; it is never reset or overwritten.

### CommonJS over ESM
Jest 30 supports ES Modules but requires additional Babel or `--experimental-vm-modules` configuration. Using CommonJS keeps `package.json` minimal and removes a common setup footgun.

### CLI reads a file or stdin
`src/index.js` checks `process.argv[2]`. If it is absent or `"-"`, stdin mode is used. If a path is given, the file is read with `fs.readFileSync` inside a `try/catch` that distinguishes `ENOENT` (file not found) from other read errors.

---

## Running Tests

```bash
# Run all tests once
npm test

# Watch mode (re-runs on file save)
npm run test:watch

# Coverage report (written to coverage/)
npm run test:coverage
```

The test suite contains **36 tests** across 11 describe blocks, covering every requirement from the challenge specification plus additional edge cases (`null`, `undefined`, scalar JSON values, Windows line endings).

---

## The Bugs This Challenge Targets

A naïve implementation typically falls into one or more of these traps:

| Bug | Consequence |
|---|---|
| `JSON.parse` on the entire block | Crashes on the first bad line; all subsequent records are lost |
| No blank-line guard | Parsing `""` raises a spurious `SyntaxError` |
| Lenient JSON library | Trailing commas silently accepted; invalid data goes undetected |
| Clearing `ok` on error | Previously valid records are dropped |
| 0-based line numbers | Error locations are off by one |

All five are avoided in this implementation.

---

## Trade-offs

| Decision | Trade-off |
|---|---|
| Synchronous `readFileSync` in CLI | Simple and appropriate for small files; would need streaming for very large inputs (multi-GB) |
| `err.message` taken verbatim from `JSON.parse` | Human-readable and accurate, but the exact wording is V8-specific and may differ across Node.js versions |
| No explicit rejection of non-object JSON scalars | `JSON.parse('42')` succeeds and is pushed to `ok`. The spec says "JSON objects" but does not explicitly forbid scalars. Documented in tests rather than guarded. |
| CommonJS module system | Avoids ESM/Jest config complexity; acceptable for a self-contained CLI challenge |
| No `--help` flag | Keeps the CLI minimal as the spec requires; easy to add with `commander` if needed |

---

## Future Work

- **Streaming parser** — replace `readFileSync` with a readline stream for memory-efficient processing of very large JSONL files.
- **Strict object mode** — optional flag to reject non-object JSON values (arrays, scalars) and report them as errors.
- **`--help` / `--version` flags** — basic CLI ergonomics via `commander` or `yargs`.
- **Exit code semantics** — return exit code `1` when any parse errors are present, so the CLI can be used in shell pipelines.
- **Schema validation** — optional JSON Schema validation of each parsed object.
