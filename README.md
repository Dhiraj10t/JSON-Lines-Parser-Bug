# JSONL Parser — Bug Fix & Robust Error Handling

A robust Node.js JSON Lines (JSONL) parser that processes records independently, handles malformed JSON gracefully, skips blank lines, and reports structured errors with accurate 1-based line numbers.

The project was developed as part of an AI coding challenge focused on debugging, test-driven development, error handling, and clean software engineering practices.

---

## Overview

JSONL (JSON Lines) is a format where each line contains a separate JSON value.

A common parser failure is to stop processing the entire file when one line contains malformed JSON. This project solves that problem by processing each line independently.

### Key behavior

* Valid JSON records are added to `ok`.
* Blank and whitespace-only lines are skipped.
* Malformed JSON is added to `errors`.
* Trailing commas are correctly treated as invalid JSON.
* Parsing continues after invalid lines.
* Previously valid records are never discarded.
* Errors contain the corresponding 1-based line number and reason.

---

## Features

* ✅ Line-by-line JSONL parsing
* ✅ Valid JSON record extraction
* ✅ Blank-line handling
* ✅ Whitespace-only line handling
* ✅ Malformed JSON detection
* ✅ Trailing comma detection
* ✅ Structured error reporting
* ✅ 1-based line numbers
* ✅ Continues parsing after errors
* ✅ Preserves valid records around invalid lines
* ✅ CLI for parsing JSONL files
* ✅ Comprehensive Jest test suite
* ✅ Handles Windows-style `\r\n` line endings
* ✅ Handles empty and whitespace-only input
* ✅ Handles nested JSON objects
* ✅ Handles invalid input safely

---

## Tech Stack

* **Node.js** — Runtime
* **JavaScript** — Implementation language
* **Jest** — Unit and regression testing
* **Git** — Version control

No database, web server, or external API is required because the task is focused on JSONL parsing.

---

## Project Structure

```text
Backend/
├── src/
│   ├── parser/
│   │   └── jsonlParser.js       # Core JSONL parsing logic
│   └── index.js                 # CLI entry point
│
├── tests/
│   └── jsonlParser.test.js      # Jest unit and regression tests
│
├── sample/
│   └── input.jsonl              # Sample JSONL input
│
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── prompt.md                    # AI prompts used during development
```

---

## Architecture & Design Decisions

The application follows a simple separation of responsibilities.

```text
JSONL File
    │
    ▼
CLI (src/index.js)
    │
    ▼
JSONL Parser (src/parser/jsonlParser.js)
    │
    ├── Valid JSON ──────► ok[]
    │
    ├── Blank Line ──────► Skip
    │
    └── Invalid JSON ────► errors[]
```

### Line-by-line error handling

Each line is processed independently.

Conceptually:

```text
Read line
   │
   ├── Blank? ────────► Skip
   │
   ├── Valid JSON? ───► Add to ok
   │
   └── Invalid JSON? ─► Add error + continue
```

The parser does not wrap the entire file processing operation in a single error handler. Instead, errors are handled at the individual-line level.

This ensures that one malformed record cannot prevent valid records later in the file from being processed.

### Standard JSON behavior

The parser uses standard JSON parsing behavior.

For example:

```json
{"id": 1,}
```

contains a trailing comma and is not valid standard JSON.

Rather than silently modifying the input, the parser records it as an error and continues processing subsequent lines.

---

## Input Format

The application accepts JSONL text where each non-empty line contains a JSON value.

Example:

```json
{"id":1,"name":"Alice","role":"admin"}
{"id":2,"name":"Bob","role":"user"}

{"id":3,"name":"Carol","role":"user"}
{"id":4,"name":"Invalid",}
not valid json
{"id":5,"name":"Dave","role":"guest"}
```

Blank lines are allowed.

---

## Output Format

The parser returns:

```json
{
  "ok": [
    {
      "id": 1,
      "name": "Alice",
      "role": "admin"
    }
  ],
  "errors": [
    {
      "line": 5,
      "message": "Invalid JSON..."
    }
  ]
}
```

### Output properties

#### `ok`

Contains successfully parsed JSON values.

#### `errors`

Contains errors encountered while processing individual lines.

Each error contains:

```json
{
  "line": 5,
  "message": "Reason for parsing failure"
}
```

Line numbers are **1-based**.

---

## Example

Given:

```text
{"id":1,"name":"Alice"}

{"id":2,"name":"Bob",}
invalid json
{"id":3,"name":"Carol"}
```

The parser continues after both invalid lines.

Result:

```json
{
  "ok": [
    {
      "id": 1,
      "name": "Alice"
    },
    {
      "id": 3,
      "name": "Carol"
    }
  ],
  "errors": [
    {
      "line": 3,
      "message": "Invalid JSON..."
    },
    {
      "line": 4,
      "message": "Invalid JSON..."
    }
  ]
}
```

The valid record on line 5 is still processed even though previous lines contain errors.

---

## Installation

Clone the repository and navigate to the project:

```bash
cd Backend
```

Install dependencies:

```bash
npm install
```

---

## Running the Application

Run the parser against the sample JSONL file:

```bash
npm start
```

You can also provide a JSONL file directly:

```bash
node src/index.js sample/input.jsonl
```

The parsed result is printed to the console as formatted JSON.

---

## Running Tests

Run the complete Jest test suite:

```bash
npm test
```

The project currently contains:

```text
Test Suites: 1 passed, 1 total
Tests:       35 passed, 35 total
```

### Test Coverage

The test suite verifies:

* Valid JSON records
* Multiple valid records
* Blank lines
* Whitespace-only lines
* Malformed JSON
* Unquoted JSON keys
* Trailing commas
* Continuing after invalid records
* Preservation of valid records
* Multiple invalid lines
* 1-based line numbers
* Empty input
* Windows-style line endings
* Nested JSON objects
* `null` and `undefined` input
* JSON scalar values

---

## Error Handling

The parser follows a fail-safe approach.

Instead of:

```text
Invalid line
     ↓
Throw exception
     ↓
Stop entire parser
```

it uses:

```text
Invalid line
     ↓
Create structured error
     ↓
Continue processing
     ↓
Process remaining records
```

This prevents a single malformed record from causing loss of valid records.

---

## Design Trade-offs

### Simplicity over overengineering

The application intentionally does not introduce a database, web framework, authentication, or external services because they are not required for a JSONL parsing task.

### In-memory processing

The current implementation processes the complete input text in memory.

This keeps the implementation simple and suitable for the challenge.

For very large JSONL files, a streaming implementation would be more memory-efficient.

### Standard JSON parsing

The parser does not automatically repair malformed JSON such as trailing commas.

This avoids silently changing user input and keeps behavior consistent with standard JSON parsing.

---

## Future Improvements

If this application were developed further, potential improvements include:

* Streaming support for very large JSONL files
* Configurable maximum line length
* More detailed per-line status reporting
* JSON Schema validation
* Configurable error reporting
* Support for large file processing with backpressure
* Additional CLI options
* Performance benchmarking
* Integration tests for CLI behavior

---

## AI-Assisted Development

AI tools were used during the development process for planning, implementation, testing, code review, and refinement.

The prompts used during the challenge are documented in:

```text
prompt.md
```

The development process followed an iterative approach:

```text
Planning
   ↓
Implementation
   ↓
Testing
   ↓
Code Review
   ↓
Edge-Case Improvements
   ↓
Final Verification
```

---

## Testing Result

### Final Test Status

```text
PASS tests/jsonlParser.test.js

Test Suites: 1 passed, 1 total
Tests:       35 passed, 35 total
Snapshots:   0 total
```

**35/35 tests passed — 0 failures.**

---

## License

This project was created as part of a coding assessment/challenge.
