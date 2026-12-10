import test from "node:test";
import assert from "node:assert/strict";
import { createHttpApp } from "../server/index.js";

async function withServer(run) {
  const server = createHttpApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test("health reports a static worldwide catalog", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      status: "ok",
      catalog: "static",
      jobs: 13,
      availability: "worldwide"
    });
  });
});

test("REST API searches jobs", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/jobs?q=medical&limit=2`);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.status, "ok");
    assert.equal(data.jobs[0].id, "medical-healthcare-content-reviewer");
  });
});

test("REST API validates filters", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/jobs?tier=Unknown`);
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /tier must be one of/);
  });
});
