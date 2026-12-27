"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { safeJoin } = require("../server");

const root = path.resolve(__dirname, "..", "dashboard");

test("maps dashboard root to index.html", () => {
  assert.equal(safeJoin(root, "/"), path.join(root, "index.html"));
});

test("allows paths inside dashboard", () => {
  assert.equal(safeJoin(root, "/data/latest.json"), path.join(root, "data", "latest.json"));
});

test("rejects traversal outside dashboard", () => {
  assert.equal(safeJoin(root, "/../dashboard-secret/secret.txt"), null);
  assert.equal(safeJoin(root, "/%2e%2e/dashboard-secret/secret.txt"), null);
});

test("rejects sibling paths sharing dashboard prefix", () => {
  assert.equal(safeJoin(root, "/../dashboard2/secret.txt"), null);
});

test("rejects NUL bytes and identifies malformed percent escapes", () => {
  assert.equal(safeJoin(root, "/%00secret"), null);
  assert.throws(() => safeJoin(root, "/%E0%A4%A"), URIError);
});
