'use strict';

/**
 * CLI entry point for the JSONL parser.
 *
 * Usage:
 *   node src/index.js <path-to-file.jsonl>
 *   node src/index.js -          # read from stdin
 *   cat file.jsonl | node src/index.js
 *
 * Passing no argument reads from stdin.
 * File-not-found and read errors go to stderr with exit code 1.
 */

const fs = require('fs');
const path = require('path');
const { parseJsonLines } = require('./parser/jsonlParser');

const arg = process.argv[2];

/**
 * Parse and pretty-print the result for a given JSONL string.
 * @param {string} content
 */
function run(content) {
  const result = parseJsonLines(content);
  console.log(JSON.stringify(result, null, 2));
}

// ── stdin mode ──────────────────────────────────────────────────────────────
if (!arg || arg === '-') {
  // No file argument supplied — read from stdin.
  let data = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    data += chunk;
  });
  process.stdin.on('end', () => {
    run(data);
  });
  process.stdin.on('error', (err) => {
    console.error(`stdin error: ${err.message}`);
    process.exit(1);
  });

// ── file mode ────────────────────────────────────────────────────────────────
} else {
  const filePath = path.resolve(arg);

  // Read the file directly inside try/catch.
  // This avoids the TOCTOU race that fs.existsSync + fs.readFileSync creates
  // and gives us a single, reliable error-handling path.
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    run(content);
  } catch (err) {
    const msg = err.code === 'ENOENT'
      ? `Error: file not found — ${filePath}`
      : `Error reading file: ${err.message}`;
    console.error(msg);
    process.exit(1);
  }
}
