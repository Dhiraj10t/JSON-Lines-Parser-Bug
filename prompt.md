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

## Test Results

The JSONL parser test suite was executed successfully using Jest.

## Summary

```text
Test Suites: 1 passed, 1 total
Tests:       35 passed, 35 total
Snapshots:   0 total
Time:        ~0.5 s
```

**Result: ✅ 35/35 tests passed**

## Test Coverage

### 1. Valid JSONL Records
- ✅ Parses a single valid JSON object
- ✅ Parses multiple valid JSON objects
- ✅ Returns parsed objects instead of raw JSON strings

### 2. Blank Lines
- ✅ Skips a single blank line between valid records
- ✅ Skips multiple consecutive blank lines
- ✅ Ignores trailing blank lines at EOF

### 3. Whitespace-Only Lines
- ✅ Handles lines containing only spaces
- ✅ Handles lines containing only tabs
- ✅ Handles lines containing mixed whitespace

### 4. Malformed JSON
- ✅ Records an error for malformed JSON
- ✅ Provides a non-empty error message
- ✅ Detects unquoted JSON keys

### 5. Trailing Commas
- ✅ Detects trailing commas in JSON objects
- ✅ Detects trailing commas in JSON arrays
- ✅ Records trailing-comma errors without aborting parsing

### 6. Continue After Invalid Lines
- ✅ Processes valid lines after a malformed line
- ✅ Processes all remaining lines after multiple invalid lines

### 7. Preserve Valid Records
- ✅ Preserves valid records before an invalid line
- ✅ Preserves valid records after an invalid line
- ✅ Correctly maintains the number of successful records

### 8. Multiple Invalid Lines
- ✅ Records an error for every invalid line
- ✅ Returns no successful records when all lines are invalid
- ✅ Correctly counts different types of JSON errors

### 9. 1-Based Line Numbers
- ✅ Reports an error on the first line as line `1`
- ✅ Reports errors using their actual line numbers
- ✅ Blank lines are included when calculating line numbers
- ✅ Whitespace-only lines are included when calculating line numbers
- ✅ Reports multiple error line numbers independently

### 10. Empty Input
- ✅ Empty input returns `{ ok: [], errors: [] }`
- ✅ Result always contains both `ok` and `errors` properties

### 11. Additional Edge Cases
- ✅ Handles Windows-style `\r\n` line endings
- ✅ Handles input containing only whitespace lines
- ✅ Correctly parses nested JSON objects
- ✅ Handles `null` input without throwing
- ✅ Handles `undefined` input without throwing
- ✅ Accepts valid JSON scalar values such as numbers

## Overall Result

**35/35 tests passed with 0 failures.**

The test suite verifies the parser's core functionality, malformed-input handling, error recovery, line-number accuracy, blank-line handling, and preservation of valid records.

This confirms that a malformed JSONL record does **not** terminate the entire parsing process and that valid records before and after invalid lines are retained.
