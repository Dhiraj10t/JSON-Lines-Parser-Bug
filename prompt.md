# JSON Lines Parser — AI Prompts Used During Development


## PROMPT 1: 

We are working on a Node.js coding challenge called **JSON Lines Parser Bug**.

## Task

Build a small, production-quality Node.js application that parses JSON Lines (JSONL) input line by line.

The parser must:

* Accept JSONL text as input.
* Parse each non-empty line independently.
* Skip blank and whitespace-only lines without treating them as errors.
* Parse valid JSON objects and add them to `ok`.
* Handle malformed JSON without aborting the entire parsing process.
* Handle trailing commas as invalid JSON and record an error rather than throwing/aborting.
* Continue processing after an invalid line.
* Never drop previously valid records because a later line is invalid.
* Return the required structure:

```js
{
  ok: [...],
  errors: [
    {
      line: Number,
      message: String
    }
  ]
}
```

Line numbers must be 1-based.

The application should also provide a simple CLI so a JSONL file can be passed to the Node.js application and the parsed result can be displayed.

## Testing Requirements

Use Jest.

Create regression/unit tests covering at least:

1. Valid JSONL records.
2. Blank lines.
3. Whitespace-only lines.
4. Malformed JSON.
5. JSON objects with trailing commas.
6. Continuing after an invalid line.
7. Preserving valid records before and after an invalid line.
8. Multiple invalid lines.
9. Correct 1-based line numbers.
10. Empty input.

The tests should specifically target the bugs described in the challenge.

## Project Structure

Use a simple structure such as:

backend/
├── src/
│   ├── parser/
│   │   └── jsonlParser.js
│   └── index.js
├── tests/
│   └── jsonlParser.test.js
├── sample/
│   └── input.jsonl
├── .gitignore
├── README.md
├── prompt.md
└── package.json

Do not overengineer the application. No database, authentication, Express server, frontend, or unnecessary dependencies are required.

## Important

For this first step, **DO NOT MODIFY OR CREATE ANY FILES**.

First inspect the existing backend project and provide an implementation plan covering:

1. Project structure.
2. Parser design.
3. CLI design.
4. Jest testing strategy.
5. Error-handling approach.
6. Edge cases.
7. How the implementation will satisfy every requirement.
8. Any assumptions or trade-offs.

Wait for my approval before making any code changes.

## FINAL PROMPT 2

Perform a strict final code review of the current JSONL Parser challenge implementation.

Do NOT modify any files yet.

Review the implementation against these requirements:

1. Parse JSONL line by line.
2. Skip blank and whitespace-only lines.
3. Parse valid JSON records.
4. Invalid JSON must produce a structured error:
   { line, message }
5. Parsing must continue after an invalid line.
6. Previously valid records must never be lost.
7. Trailing commas must be treated as invalid JSON and reported as errors.
8. Line numbers must be 1-based.
9. Empty input must be handled.
10. CLI must work with a JSONL file.
11. Jest tests must provide meaningful regression coverage.
12. Code should have clean separation between parser logic and CLI.
13. No unnecessary dependencies or overengineering.
14. README must explain setup, usage, architecture/design decisions, testing, trade-offs and future work.
15. prompt.md must accurately document the AI prompts used during development.
16. .gitignore must prevent node_modules, .env and coverage artifacts from being committed.

Also inspect for:

* unnecessary code
* duplicated logic
* weak error handling
* misleading comments
* brittle tests
* tests that only test implementation details instead of behavior
* security issues
* poor naming
* incorrect package scripts
* edge cases that are currently missing

At the end, provide:

A. Critical issues that MUST be fixed
B. Recommended improvements
C. Things that are already good
D. Whether the solution is ready for submission

Do not modify files until I explicitly approve the fixes.

## TEST RESULT

PASS  tests/jsonlParser.test.js
  Valid JSONL records
    √ parses a single valid JSON object (5 ms)
    √ parses multiple valid JSON objects (1 ms)
    √ ok entries are plain objects, not raw JSON strings (1 ms)
  Blank lines
    √ skips a single blank line between valid records without error
    √ skips multiple consecutive blank lines (1 ms)
    √ trailing blank line at EOF does not produce an error (1 ms)
  Whitespace-only lines
    √ skips a line containing only spaces without error (1 ms)
    √ skips a line containing only tabs without error (1 ms)
    √ skips a line containing mixed whitespace without error (1 ms)
  Malformed JSON
    √ records an error for a line with malformed JSON (1 ms)
    √ error entry has a non-empty string message (2 ms)
    √ unquoted key produces a parse error (1 ms)
  Trailing commas
    √ object with trailing comma is recorded as an error
    √ array with trailing comma is recorded as an error (1 ms)
  Continue after invalid line
    √ processes the line after a malformed line (1 ms)
    √ processes all remaining lines after multiple invalid lines (1 ms)
  Preserve valid records around invalid lines
    √ valid record before an invalid line is not dropped (1 ms)
    √ valid record after an invalid line is not dropped (1 ms)
    √ ok has exactly 2 entries when only one invalid line exists (3 ms)
  Multiple invalid lines
    √ records an error for each invalid line (1 ms)
    √ all-invalid input returns no ok entries (1 ms)
    √ trailing-comma and malformed JSON are both counted as errors
  1-based line numbers
    √ first line error reports line 1
    √ error on line 3 reports line 3
    √ blank lines count toward line number
    √ whitespace-only lines count toward line number
    √ multiple errors report correct independent line numbers
  Empty input
    √ empty string returns { ok: [], errors: [] }
    √ result always has ok and errors keys (2 ms)
  Edge cases
    √ Windows-style \r\n line endings are handled
    √ input consisting only of whitespace lines returns empty result
    √ valid JSON with nested objects is parsed correctly
    √ null input returns empty result without throwing (1 ms)
    √ undefined input returns empty result without throwing (1 ms)
    √ a line with a valid JSON scalar (number) is accepted into ok (1 ms)

Test Suites: 1 passed, 1 total
Tests:       35 passed, 35 total
Snapshots:   0 total
Time:        0.383 s, estimated 1 s
Ran all test suites.
