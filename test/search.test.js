import test from "node:test";
import assert from "node:assert/strict";
import { roles } from "../server/catalog.js";
import { searchRoles } from "../server/search.js";

test("catalog contains the 13 fixed worldwide roles", () => {
  assert.equal(roles.length, 13);
  assert.ok(roles.every((role) => role.location === "Remote · Worldwide" && !("countryCode" in role)));
  assert.ok(roles.every((role) => role.applicationUrl.startsWith("https://hirefeed.co.in/apply?role=")));
});

test("search finds software engineering and coding work", () => {
  const result = searchRoles({ query: "software engineer", limit: 5 });
  assert.equal(result.status, "ok");
  assert.equal(result.jobs[0].id, "software-engineer-ai-trainer");
});

test("search applies category and tier filters", () => {
  const result = searchRoles({ category: "Domain Expert Review", tier: "Specialist", limit: 13 });
  assert.deepEqual(result.jobs.map((job) => job.id), [
    "medical-healthcare-content-reviewer",
    "legal-content-reviewer"
  ]);
});

test("browse returns fixed catalog order and requested limit", () => {
  const result = searchRoles({ limit: 3 });
  assert.equal(result.totalResults, 3);
  assert.deepEqual(result.jobs.map((job) => job.id), roles.slice(0, 3).map((role) => role.id));
});

test("unmatched query returns no_results without broadening", () => {
  const result = searchRoles({ query: "underwater basket weaving" });
  assert.equal(result.status, "no_results");
  assert.deepEqual(result.jobs, []);
});

test("invalid input is rejected", () => {
  assert.throws(() => searchRoles({ limit: 99 }), /between 1 and 13/);
  assert.throws(() => searchRoles({ country: "IN" }), /Unsupported search field/);
});
