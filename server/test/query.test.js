import test from "node:test";
import assert from "node:assert/strict";
import { parsePage, buildSort } from "../src/lib/query.js";

test("buildSort only uses allowlisted columns and directions", () => {
  const allowed = { name: "u.name", email: "u.email" };
  assert.equal(buildSort("email", "desc", allowed, "name"), "u.email DESC");
  assert.equal(buildSort("DROP TABLE users", "invalid", allowed, "name"), "u.name ASC");
});

test("parsePage clamps unsafe values", () => {
  assert.deepEqual(parsePage({ page: "-2", limit: "999" }), {
    page: 1,
    limit: 100,
    offset: 0,
  });
  assert.deepEqual(parsePage({ page: "3", limit: "10" }), {
    page: 3,
    limit: 10,
    offset: 20,
  });
});
