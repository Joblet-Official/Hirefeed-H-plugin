import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";

import { LEGACY_WIDGET_URIS, WIDGET_HTML, WIDGET_URI } from "../server/widget.js";

const widgetScript = WIDGET_HTML.match(/<script>([\s\S]*?)<\/script>/)[1];

function loadWidget({ openai, standalone = false } = {}) {
  const sent = [];
  const timers = [];
  const listeners = {};
  const rootListeners = {};
  const observers = [];
  const warnings = [];
  const attributes = {};
  const root = {
    innerHTML: "WAITING",
    hidden: false,
    addEventListener: (type, handler) => { (rootListeners[type] ||= []).push(handler); },
    setAttribute: (name, value) => { attributes[name] = value; },
    querySelector: () => null
  };
  const body = { height: 500, style: {}, getBoundingClientRect() { return { height: this.height }; } };
  const documentElement = { style: {} };
  const parent = { postMessage: (message) => sent.push(JSON.parse(JSON.stringify(message))) };
  const window = {
    openai,
    addEventListener: (type, handler) => { (listeners[type] ||= []).push(handler); },
    matchMedia: () => ({ matches: false })
  };
  window.parent = standalone ? window : parent;
  vm.runInNewContext(widgetScript, {
    window,
    URL,
    document: { getElementById: () => root, body, documentElement },
    console: { warn: (...args) => warnings.push(args) },
    setTimeout: (fn, ms) => { const timer = { fn, ms, cleared: false }; timers.push(timer); return timer; },
    clearTimeout: (timer) => { timer.cleared = true; },
    ResizeObserver: class { constructor(callback) { this.callback = callback; observers.push(this); } observe() { this.callback(); } }
  });
  return {
    sent, listeners, rootListeners, observers, warnings, root, body, attributes,
    fromHost: (data, source = parent) => (listeners.message || []).forEach((handler) => handler({ source, data })),
    settle: () => new Promise((resolve) => setImmediate(resolve)),
    fire: (ms) => timers.filter((timer) => timer.ms === ms && !timer.cleared).forEach((timer) => timer.fn())
  };
}

async function connectedWidget(options) {
  const widget = loadWidget(options);
  widget.fromHost({ jsonrpc: "2.0", id: widget.sent[0].id, result: { protocolVersion: "2026-01-26" } });
  await widget.settle();
  return widget;
}

const job = {
  id: "ai-data-annotator-labeler",
  tier: "General",
  category: "Language & Content",
  title: "AI Data Annotator / Labeler",
  tagline: "Teach AI.",
  description: "Tag, sort, and label <data>.",
  pay: "$15–$22/hr",
  payNote: "Paid per project · Weekly cadence",
  schedule: "Full-Time / Part-Time",
  contractType: "Independent contractor",
  location: "Remote · Worldwide",
  applicationUrl: "https://hirefeed.co.in/apply?role=ai-data-annotator-labeler#apply"
};
const okData = { status: "ok", appliedFilters: {}, totalResults: 1, jobs: [job] };
const toolResult = (structuredContent) => ({ content: [{ type: "text", text: "Found" }], structuredContent });
const deliver = (widget, params) => widget.fromHost({ jsonrpc: "2.0", method: "ui/notifications/tool-result", params });

test("widget sends ui/initialize first and nothing else until the host replies", () => {
  const widget = loadWidget();
  assert.equal(widget.sent.length, 1);
  assert.equal(widget.sent[0].method, "ui/initialize");
  assert.deepEqual(widget.sent[0].params, {
    appInfo: { name: "hirefeed-opportunities-cards", version: "1.0.0" },
    appCapabilities: {},
    protocolVersion: "2026-01-26"
  });
});

test("widget sends initialized after the reply, then reports its size", async () => {
  const widget = await connectedWidget();
  assert.deepEqual(widget.sent.slice(1).map((message) => message.method), [
    "ui/notifications/initialized",
    "ui/notifications/size-changed"
  ]);
  assert.equal(widget.sent[2].params.height, 500);
});

test("widget renders a Workada-style card with Hirefeed job fields", async () => {
  const widget = await connectedWidget();
  deliver(widget, toolResult(okData));
  const html = widget.root.innerHTML;
  assert.match(html, /class="result-count" role="status">Showing 1 of 1 result</);
  assert.match(html, /class="carousel is-single"/);
  assert.match(html, /<article class="job-card">/);
  assert.match(html, /<div class="job-tag">Language &amp; Content · General<\/div>/);
  assert.match(html, /<h3 class="job-title">AI Data Annotator \/ Labeler<\/h3>/);
  assert.match(html, /📍[\s\S]*Remote · Worldwide/);
  assert.match(html, /💰[\s\S]*<strong>\$15–\$22\/hr<\/strong> · Paid per project/);
  assert.match(html, /🕒[\s\S]*Full-Time \/ Part-Time · Independent contractor/);
  assert.match(html, /<p class="job-summary">Tag, sort, and label &lt;data&gt;.<\/p>/);
  assert.match(html, /data-url="https:\/\/hirefeed\.co\.in\/apply\?role=ai-data-annotator-labeler#apply"/);
  assert.match(html, /View &amp; Apply →/);
  assert.equal(widget.attributes["aria-busy"], "false");
});

test("widget shows a keyboard-navigable carousel for several results", async () => {
  const widget = await connectedWidget();
  const jobs = Array.from({ length: 10 }, (_, index) => ({ ...job, title: `Role ${index}` }));
  deliver(widget, toolResult({ status: "ok", appliedFilters: {}, totalResults: 10, jobs }));
  const html = widget.root.innerHTML;
  assert.equal((html.match(/<article class="job-card">/g) || []).length, 8);
  assert.match(html, /Showing 8 of 10 results/);
  assert.match(html, /role="region" tabindex="0" aria-describedby="carousel-instructions"/);
});

test("widget disables apply for links outside the Hirefeed application page", async () => {
  const widget = await connectedWidget();
  for (const applicationUrl of ["https://evil.example/apply", "http://hirefeed.co.in/apply", "https://hirefeed.co.in/other", "javascript:alert(1)"]) {
    deliver(widget, toolResult({ ...okData, jobs: [{ ...job, applicationUrl }] }));
    assert.doesNotMatch(widget.root.innerHTML, /data-url=/);
    assert.match(widget.root.innerHTML, /Application unavailable/);
  }
});

test("widget opens the application link through ChatGPT", async () => {
  const opened = [];
  const widget = await connectedWidget({ openai: { openExternal: async (args) => { opened.push(args); } } });
  const button = {
    disabled: false,
    textContent: "View & Apply →",
    getAttribute: () => job.applicationUrl,
    setAttribute() {},
    removeAttribute() {}
  };
  await widget.rootListeners.click[0]({ target: { closest: () => button } });
  assert.deepEqual(JSON.parse(JSON.stringify(opened)), [{ href: job.applicationUrl }]);
  assert.equal(button.disabled, false);
  assert.equal(button.textContent, "View & Apply →");
});

test("widget hides itself for no results and shows messages for errors and cancellations", async () => {
  const widget = await connectedWidget();
  deliver(widget, toolResult({ status: "no_results", appliedFilters: {}, totalResults: 0, jobs: [] }));
  assert.equal(widget.root.innerHTML, "");
  assert.equal(widget.root.hidden, true);
  deliver(widget, { isError: true, content: [{ type: "text", text: "Invalid search request." }] });
  assert.equal(widget.root.hidden, false);
  assert.match(widget.root.innerHTML, /could not complete this search/);
  widget.fromHost({ jsonrpc: "2.0", method: "ui/notifications/tool-cancelled", params: {} });
  assert.match(widget.root.innerHTML, /cancelled/);
});

test("widget still accepts tool output through window.openai", () => {
  const initial = loadWidget({ openai: { toolOutput: okData } });
  assert.match(initial.root.innerHTML, /AI Data Annotator/);
  const later = loadWidget();
  later.listeners["openai:set_globals"][0]({ detail: { globals: { toolOutput: okData } } });
  assert.match(later.root.innerHTML, /AI Data Annotator/);
});

test("widget ignores other windows and non JSON-RPC messages", async () => {
  const widget = await connectedWidget();
  const before = widget.sent.length;
  widget.fromHost({ jsonrpc: "2.0", method: "ui/notifications/tool-result", params: toolResult(okData) }, {});
  widget.fromHost({ method: "ui/notifications/tool-result", params: toolResult(okData) });
  widget.fromHost(null);
  assert.equal(widget.root.innerHTML, "WAITING");
  assert.equal(widget.sent.length, before);
});

test("widget never claims initialized after an error reply or a timeout", async () => {
  const rejected = loadWidget();
  rejected.fromHost({ jsonrpc: "2.0", id: rejected.sent[0].id, error: { code: -1, message: "no" } });
  await rejected.settle();
  assert.equal(rejected.sent.length, 1);
  assert.equal(rejected.warnings.length, 1);
  const timedOut = loadWidget();
  timedOut.fire(10000);
  await timedOut.settle();
  assert.equal(timedOut.sent.length, 1);
  assert.equal(timedOut.warnings.length, 1);
});

test("widget answers host requests", async () => {
  const widget = await connectedWidget();
  widget.sent.length = 0;
  widget.fromHost({ jsonrpc: "2.0", id: 91, method: "ping" });
  widget.fromHost({ jsonrpc: "2.0", id: 92, method: "ui/resource-teardown", params: {} });
  widget.fromHost({ jsonrpc: "2.0", id: 93, method: "made/up" });
  assert.deepEqual(widget.sent[0], { jsonrpc: "2.0", id: 91, result: {} });
  assert.deepEqual(widget.sent[1], { jsonrpc: "2.0", id: 92, result: {} });
  assert.equal(widget.sent[2].error.code, -32601);
});

test("widget reports a size only when the height changes", async () => {
  const widget = await connectedWidget();
  const sizes = () => widget.sent.filter((message) => message.method === "ui/notifications/size-changed").map((message) => message.params.height);
  widget.observers[0].callback();
  assert.deepEqual(sizes(), [500]);
  widget.body.height = 610.2;
  widget.observers[0].callback();
  widget.observers[0].callback();
  assert.deepEqual(sizes(), [500, 611]);
});

test("widget stays silent when opened without a host", () => {
  const widget = loadWidget({ standalone: true });
  assert.equal(widget.sent.length, 0);
  assert.equal(widget.warnings.length, 0);
});

test("widget uses a fresh resource URI and still serves the old Hirefeed URIs", () => {
  assert.equal(WIDGET_URI, "ui://hirefeed-opportunities/job-cards-v1.html");
  assert.deepEqual(LEGACY_WIDGET_URIS, ["ui://hirefeed/job-cards-v2.html", "ui://hirefeed/job-cards-v1.html"]);
});

test("widget uses the hirefeed.co.in light-theme colours", () => {
  assert.match(WIDGET_HTML, /color-scheme: light/);
  assert.match(WIDGET_HTML, /--hf-bg: #FBFBFC/);
  assert.match(WIDGET_HTML, /--hf-bone: #0A0908/);
  assert.match(WIDGET_HTML, /--hf-sodium: #E55E00/);
  assert.doesNotMatch(WIDGET_HTML, /#ef7f48|#b4511f|#0a0b0f/i);
  assert.doesNotMatch(WIDGET_HTML, /workada/i);
});
