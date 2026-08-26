'use strict';

/**
 * Parse a JSON Lines (JSONL) string and return a structured result.
 *
 * Rules:
 *  - Each non-empty line is parsed independently with JSON.parse.
 *  - Blank and whitespace-only lines are silently skipped (never errors).
 *  - A parse failure on one line does NOT abort processing of subsequent lines.
 *  - Valid records accumulated before an invalid line are always preserved.
 *  - Trailing commas (e.g. {"a":1,}) are treated as invalid JSON by V8's
 *    native JSON.parse and are therefore recorded as errors automatically.
 *  - Line numbers in errors are 1-based.
 *
 * @param {string} input  Raw JSONL text. May use \n or \r\n line endings.
 * @returns {{ ok: unknown[], errors: Array<{ line: number, message: string }> }}
 */
function parseJsonLines(input) {
  const ok = [];
  const errors = [];

  // Guard: non-string or empty input returns empty result immediately.
  if (typeof input !== 'string' || input.length === 0) {
    return { ok, errors };
  }

  // Split on both Unix (\n) and Windows (\r\n) line endings.
  const lines = input.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1; // 1-based
    const trimmed = lines[i].trim(); // trim once; reused for both checks below

    // Skip blank and whitespace-only lines — they are not errors.
    if (trimmed === '') {
      continue;
    }

    try {
      // Parse the trimmed line so surrounding whitespace does not cause a
      // spurious SyntaxError. Content inside string values is unaffected.
      const parsed = JSON.parse(trimmed);
      ok.push(parsed);
    } catch (err) {
      // Record the error and continue — never abort the loop.
      errors.push({
        line: lineNumber,
        message: err.message,
      });
    }
  }

  return { ok, errors };
}

module.exports = { parseJsonLines };
