'use strict';

const { parseJsonLines } = require('../src/parser/jsonlParser');

// ─────────────────────────────────────────────────────────────────────────────
// Helper: build a multi-line JSONL string from an array of raw line strings.
// Each element in the array becomes one line in the output.
// ─────────────────────────────────────────────────────────────────────────────
const lines = (...args) => args.join('\n');

// ─────────────────────────────────────────────────────────────────────────────
// 1. Valid JSONL records
// ─────────────────────────────────────────────────────────────────────────────
describe('Valid JSONL records', () => {
  test('parses a single valid JSON object', () => {
    const result = parseJsonLines('{"id":1,"name":"Alice"}');
    expect(result.ok).toEqual([{ id: 1, name: 'Alice' }]);
    expect(result.errors).toHaveLength(0);
  });

  test('parses multiple valid JSON objects', () => {
    const input = lines(
      '{"id":1,"name":"Alice"}',
      '{"id":2,"name":"Bob"}',
      '{"id":3,"name":"Carol"}'
    );
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(3);
    expect(result.ok[0]).toEqual({ id: 1, name: 'Alice' });
    expect(result.ok[1]).toEqual({ id: 2, name: 'Bob' });
    expect(result.ok[2]).toEqual({ id: 3, name: 'Carol' });
    expect(result.errors).toHaveLength(0);
  });

  test('ok entries are plain objects, not raw JSON strings', () => {
    const result = parseJsonLines('{"x":42}');
    expect(typeof result.ok[0]).toBe('object');
    expect(result.ok[0]).not.toBeNull();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Blank lines
// ─────────────────────────────────────────────────────────────────────────────
describe('Blank lines', () => {
  test('skips a single blank line between valid records without error', () => {
    const input = lines(
      '{"id":1}',
      '',
      '{"id":2}'
    );
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(2);
    expect(result.errors).toHaveLength(0);
  });

  test('skips multiple consecutive blank lines', () => {
    const input = lines('{"id":1}', '', '', '', '{"id":2}');
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(2);
    expect(result.errors).toHaveLength(0);
  });

  test('trailing blank line at EOF does not produce an error', () => {
    const input = '{"id":1}\n';
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(1);
    expect(result.errors).toHaveLength(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. Whitespace-only lines
// ─────────────────────────────────────────────────────────────────────────────
describe('Whitespace-only lines', () => {
  test('skips a line containing only spaces without error', () => {
    const input = lines('{"id":1}', '   ', '{"id":2}');
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(2);
    expect(result.errors).toHaveLength(0);
  });

  test('skips a line containing only tabs without error', () => {
    const input = lines('{"id":1}', '\t\t', '{"id":2}');
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(2);
    expect(result.errors).toHaveLength(0);
  });

  test('skips a line containing mixed whitespace without error', () => {
    const input = lines('{"id":1}', '  \t  ', '{"id":2}');
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(2);
    expect(result.errors).toHaveLength(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. Malformed JSON
// ─────────────────────────────────────────────────────────────────────────────
describe('Malformed JSON', () => {
  test('records an error for a line with malformed JSON', () => {
    const result = parseJsonLines('{bad json}');
    expect(result.ok).toHaveLength(0);
    expect(result.errors).toHaveLength(1);
  });

  test('error entry has a non-empty string message', () => {
    const result = parseJsonLines('{bad json}');
    expect(typeof result.errors[0].message).toBe('string');
    expect(result.errors[0].message.length).toBeGreaterThan(0);
  });

  test('unquoted key produces a parse error', () => {
    const result = parseJsonLines('{name: "Alice"}');
    expect(result.errors).toHaveLength(1);
    expect(result.ok).toHaveLength(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. Trailing commas treated as invalid
// ─────────────────────────────────────────────────────────────────────────────
describe('Trailing commas', () => {
  test('object with trailing comma is recorded as an error', () => {
    const result = parseJsonLines('{"a":1,}');
    expect(result.errors).toHaveLength(1);
    expect(result.ok).toHaveLength(0);
  });

  test('array with trailing comma is recorded as an error', () => {
    const result = parseJsonLines('[1,2,3,]');
    expect(result.errors).toHaveLength(1);
    expect(result.ok).toHaveLength(0);
  });
  // Note: a separate "does not throw" test was removed as redundant —
  // the two tests above would fail before they could assert if the function threw.
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. Continue processing after an invalid line
// ─────────────────────────────────────────────────────────────────────────────
describe('Continue after invalid line', () => {
  test('processes the line after a malformed line', () => {
    const input = lines(
      '{"id":1}',
      '{bad}',
      '{"id":3}'
    );
    const result = parseJsonLines(input);
    // Line 3 must be present in ok, proving the loop did not abort.
    expect(result.ok).toContainEqual({ id: 3 });
  });

  test('processes all remaining lines after multiple invalid lines', () => {
    const input = lines(
      '{bad1}',
      '{bad2}',
      '{"id":3}'
    );
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(1);
    expect(result.errors).toHaveLength(2);
    expect(result.ok[0]).toEqual({ id: 3 });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. Preserving valid records before AND after an invalid line
// ─────────────────────────────────────────────────────────────────────────────
describe('Preserve valid records around invalid lines', () => {
  // Shared fixture: valid → invalid → valid ("sandwich" pattern).
  const sandwichInput = lines('{"id":1}', '{bad}', '{"id":3}');

  test('valid record before an invalid line is not dropped', () => {
    const result = parseJsonLines(sandwichInput);
    expect(result.ok).toContainEqual({ id: 1 });
  });

  test('valid record after an invalid line is not dropped', () => {
    const result = parseJsonLines(sandwichInput);
    expect(result.ok).toContainEqual({ id: 3 });
  });

  test('ok has exactly 2 entries when only one invalid line exists', () => {
    const result = parseJsonLines(sandwichInput);
    expect(result.ok).toHaveLength(2);
    expect(result.errors).toHaveLength(1);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. Multiple invalid lines
// ─────────────────────────────────────────────────────────────────────────────
describe('Multiple invalid lines', () => {
  test('records an error for each invalid line', () => {
    const input = lines(
      '{"id":1}',
      '{bad1}',
      '{"id":3}',
      '{bad2}',
      '{bad3}'
    );
    const result = parseJsonLines(input);
    expect(result.errors).toHaveLength(3);
    expect(result.ok).toHaveLength(2);
  });

  test('all-invalid input returns no ok entries', () => {
    const input = lines('{bad1}', '{bad2}', '{bad3}');
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(0);
    expect(result.errors).toHaveLength(3);
  });

  test('trailing-comma and malformed JSON are both counted as errors', () => {
    const input = lines('{"a":1,}', '{bad}');
    const result = parseJsonLines(input);
    expect(result.errors).toHaveLength(2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9. Correct 1-based line numbers
// ─────────────────────────────────────────────────────────────────────────────
describe('1-based line numbers', () => {
  test('first line error reports line 1', () => {
    const result = parseJsonLines('{bad}');
    expect(result.errors[0].line).toBe(1);
  });

  test('error on line 3 reports line 3', () => {
    const input = lines('{"id":1}', '{"id":2}', '{bad}');
    const result = parseJsonLines(input);
    expect(result.errors[0].line).toBe(3);
  });

  test('blank lines count toward line number', () => {
    // Line 1: valid, Line 2: blank (skipped), Line 3: invalid
    const input = lines('{"id":1}', '', '{bad}');
    const result = parseJsonLines(input);
    expect(result.errors[0].line).toBe(3);
  });

  test('whitespace-only lines count toward line number', () => {
    // Line 1: valid, Line 2: whitespace (skipped), Line 3: invalid
    const input = lines('{"id":1}', '   ', '{bad}');
    const result = parseJsonLines(input);
    expect(result.errors[0].line).toBe(3);
  });

  test('multiple errors report correct independent line numbers', () => {
    const input = lines(
      '{"id":1}',  // line 1 — ok
      '{bad}',     // line 2 — error
      '{"id":3}',  // line 3 — ok
      '{bad}',     // line 4 — error
    );
    const result = parseJsonLines(input);
    expect(result.errors[0].line).toBe(2);
    expect(result.errors[1].line).toBe(4);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 10. Empty input
// ─────────────────────────────────────────────────────────────────────────────
describe('Empty input', () => {
  test('empty string returns { ok: [], errors: [] }', () => {
    const result = parseJsonLines('');
    expect(result.ok).toEqual([]);
    expect(result.errors).toEqual([]);
  });

  test('result always has ok and errors keys', () => {
    const result = parseJsonLines('');
    expect(result).toHaveProperty('ok');
    expect(result).toHaveProperty('errors');
    expect(Array.isArray(result.ok)).toBe(true);
    expect(Array.isArray(result.errors)).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Edge cases
// ─────────────────────────────────────────────────────────────────────────────
describe('Edge cases', () => {
  test('Windows-style \\r\\n line endings are handled', () => {
    const input = '{"id":1}\r\n{"id":2}';
    const result = parseJsonLines(input);
    expect(result.ok).toHaveLength(2);
    expect(result.errors).toHaveLength(0);
  });

  test('input consisting only of whitespace lines returns empty result', () => {
    const input = lines('   ', '\t', '  ');
    const result = parseJsonLines(input);
    expect(result.ok).toEqual([]);
    expect(result.errors).toEqual([]);
  });

  test('valid JSON with nested objects is parsed correctly', () => {
    const input = '{"user":{"id":1,"tags":["a","b"]}}';
    const result = parseJsonLines(input);
    expect(result.ok[0]).toEqual({ user: { id: 1, tags: ['a', 'b'] } });
    expect(result.errors).toHaveLength(0);
  });

  test('null input returns empty result without throwing', () => {
    // The parser guards against non-string input gracefully.
    expect(() => parseJsonLines(null)).not.toThrow();
    const result = parseJsonLines(null);
    expect(result.ok).toEqual([]);
    expect(result.errors).toEqual([]);
  });

  test('undefined input returns empty result without throwing', () => {
    expect(() => parseJsonLines(undefined)).not.toThrow();
    const result = parseJsonLines(undefined);
    expect(result.ok).toEqual([]);
    expect(result.errors).toEqual([]);
  });

  test('a line with a valid JSON scalar (number) is accepted into ok', () => {
    // The spec says "JSON objects" but JSON.parse accepts any valid JSON value.
    // This documents the actual behaviour: scalars are pushed to ok.
    const result = parseJsonLines('42');
    expect(result.ok).toEqual([42]);
    expect(result.errors).toHaveLength(0);
  });
});
