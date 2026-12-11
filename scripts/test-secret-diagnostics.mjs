import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Compile the pure sanitizer without Next's server-only boundary for this Node test.
const source = await readFile(new URL("../src/lib/secret-diagnostics.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source.replace('import "server-only";', ""), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { secretSafeDiagnostic } = await import("data:text/javascript;base64," + Buffer.from(outputText).toString("base64"));

const key = "sample value/with+specials";
process.env.TEST_DIAGNOSTIC_API_KEY = key;
assert.equal(secretSafeDiagnostic("provider echoed " + key), "provider echoed [redacted]");
assert.equal(secretSafeDiagnostic("encoded " + encodeURIComponent(key)), "encoded [redacted]");
assert.equal(secretSafeDiagnostic("request?api_key=old-value&status=403"), "request?api_key=[redacted]&status=403");
assert.equal(secretSafeDiagnostic('{"refresh_token":"old-value"}'), '{"refresh_token":"[redacted]"}');
assert.equal(secretSafeDiagnostic("Authorization: Bearer old-value"), "Authorization: [redacted]");
assert.equal(secretSafeDiagnostic("postgresql://" + "user:pass@" + "example.test/db"), "[database-url]");
assert.equal(secretSafeDiagnostic("https://" + "user:pass@" + "example.test"), "https://[redacted]@example.test");
assert.equal(secretSafeDiagnostic("AIza" + "X".repeat(35)), "[redacted]");
assert.equal(secretSafeDiagnostic("safe diagnostic"), "safe diagnostic");
assert.equal(secretSafeDiagnostic("abcdef", 3), "abc");
delete process.env.TEST_DIAGNOSTIC_API_KEY;
console.log("Secret diagnostic redaction checks passed.");
