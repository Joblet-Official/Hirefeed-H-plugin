import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createHttpApp } from "../server/index.js";

test("MCP client initializes, discovers, and calls the search tool", async (t) => {
  const httpServer = createHttpApp().listen(0);
  await new Promise((resolve) => httpServer.once("listening", resolve));
  const address = httpServer.address();
  const client = new Client({ name: "hirefeed-test-client", version: "0.1.0" });
  const transport = new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/mcp`));

  try {
    await client.connect(transport);
    const tools = await client.listTools();
    assert.deepEqual(tools.tools.map((tool) => tool.name), ["search_hirefeed_roles"]);
    const searchTool = tools.tools[0];
    const uri = searchTool._meta.ui.resourceUri;
    const missing = "ui://hirefeed/job-cards-v999.html";
    const info = t.mock.method(console, "info", () => {});
    const widget = await client.readResource({ uri });
    assert.equal(widget.contents[0].uri, uri);
    assert.deepEqual(searchTool._meta, { ui: { resourceUri: uri }, "openai/outputTemplate": uri });
    assert.equal(uri, "ui://hirefeed-opportunities/job-cards-v1.html");
    assert.deepEqual(widget.contents[0]._meta, widget._meta);
    const legacyUri = "ui://hirefeed/job-cards-v2.html";
    const listed = await client.listResources();
    assert.deepEqual(listed.resources.map(resource => resource.uri), [uri, legacyUri, "ui://hirefeed/job-cards-v1.html"]);
    const legacy = await client.readResource({ uri: legacyUri });
    assert.deepEqual(legacy.contents, [{ ...widget.contents[0], uri: legacyUri }]);
    assert.ok(widget._meta.ui.domain);
    assert.deepEqual(widget._meta["openai/widgetCSP"].redirect_domains, ["https://hirefeed.co.in"]);
    await assert.rejects(client.readResource({ uri: missing }), /Resource not found/);
    const reads = info.mock.calls.map(call => JSON.parse(call.arguments[0]));
    assert.deepEqual(reads.map(entry => [entry.event, entry.uri, entry.outcome]), [
      ["hirefeed_widget_read", uri, "found"],
      ["hirefeed_widget_read", legacyUri, "found"],
      ["hirefeed_widget_read", missing, "not_found"]
    ]);
    assert.ok(reads.every(entry => Number.isFinite(Date.parse(entry.timestamp))));
    assert.match(searchTool.description, /^Use this only when the user's current request explicitly asks/);
    assert.match(searchTool.description, /Do not call merely because Hirefeed is selected or mentioned/);
    assert.match(searchTool.description, /travel or flight booking, weather, arithmetic/);
    assert.deepEqual(searchTool.inputSchema.required, ["query"]);
    assert.equal(searchTool.inputSchema.properties.query.minLength, 1);
    assert.match(searchTool.inputSchema.properties.query.description, /Never invent a query/);

    const missingQuery = await client.callTool({
      name: "search_hirefeed_roles",
      arguments: {}
    });
    assert.equal(missingQuery.isError, true);
    assert.equal(missingQuery.structuredContent, undefined);
    assert.match(missingQuery.content[0].text, /requires an explicit role, skill, or job keyword/);

    const result = await client.callTool({
      name: "search_hirefeed_roles",
      arguments: { query: "legal", tier: "Specialist", limit: 3 }
    });
    assert.equal(result.isError, undefined);
    assert.deepEqual(result._meta, searchTool._meta);
    assert.equal(result.structuredContent.status, "ok");
    assert.equal(result.structuredContent.jobs[0].id, "legal-content-reviewer");
  } finally {
    await client.close();
    await new Promise((resolve, reject) => httpServer.close((error) => error ? reject(error) : resolve()));
  }
});
