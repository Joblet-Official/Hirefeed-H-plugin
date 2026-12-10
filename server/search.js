import { categories, roles, tiers } from "./catalog.js";

const STOP_WORDS = new Set([
  "a", "an", "and", "for", "in", "job", "jobs", "me", "of", "or", "role", "roles",
  "remote", "show", "the", "to", "us", "usa", "united", "states", "work",
  "worldwide", "global", "anywhere", "international"
]);

function normalized(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLocaleLowerCase("en-US")
    .replace(/[^\p{L}\p{N}+#.&/-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(value) {
  return normalized(value)
    .split(" ")
    .filter((token) => token && !STOP_WORDS.has(token));
}

function assertOptionalEnum(value, allowed, label) {
  if (value === undefined || value === null || value === "") return undefined;
  const match = allowed.find((item) => item.toLocaleLowerCase("en-US") === String(value).toLocaleLowerCase("en-US"));
  if (!match) throw new TypeError(`${label} must be one of: ${allowed.join(", ")}.`);
  return match;
}

export function parseSearchInput(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Search input must be an object.");
  }
  const allowedKeys = new Set(["query", "category", "tier", "limit"]);
  for (const key of Object.keys(input)) {
    if (!allowedKeys.has(key)) throw new TypeError(`Unsupported search field: ${key}.`);
  }

  const query = input.query === undefined ? "" : String(input.query).trim();
  if (query.length > 120) throw new TypeError("query must be at most 120 characters.");
  const category = assertOptionalEnum(input.category, categories, "category");
  const tier = assertOptionalEnum(input.tier, tiers, "tier");
  const limit = input.limit === undefined ? 8 : Number(input.limit);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 13) {
    throw new TypeError("limit must be an integer between 1 and 13.");
  }
  return { query, category, tier, limit };
}

function scoreRole(role, query) {
  const phrase = normalized(query);
  if (!phrase) return 1;

  const queryTokens = tokens(query);
  if (!queryTokens.length) return 1;

  const title = normalized(role.title);
  const category = normalized(role.category);
  const body = normalized(`${role.tagline} ${role.description} ${role.payNote}`);
  let score = title.includes(phrase) ? 100 : 0;

  for (const token of queryTokens) {
    if (title.includes(token)) score += 20;
    if (category.includes(token)) score += 10;
    if (body.includes(token)) score += 3;
  }
  return score;
}

export function searchRoles(rawInput = {}) {
  const input = parseSearchInput(rawInput);
  const matches = roles
    .filter((role) => !input.category || role.category === input.category)
    .filter((role) => !input.tier || role.tier === input.tier)
    .map((role, index) => ({ role, index, score: scoreRole(role, input.query) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, input.limit)
    .map(({ role }) => role);

  return {
    status: matches.length ? "ok" : "no_results",
    appliedFilters: {
      query: input.query,
      category: input.category ?? null,
      tier: input.tier ?? null,
      limit: input.limit
    },
    totalResults: matches.length,
    jobs: matches
  };
}

export function getRole(id) {
  return roles.find((role) => role.id === id) ?? null;
}
