import fs from "node:fs";
import { fileURLToPath } from "node:url";

// ChatGPT uses the resource URI as the widget cache key. This plugin is a fresh
// submission, so it starts its own URI namespace instead of reusing the old
// ui://hirefeed/... templates. Bump the version whenever the HTML or its
// resource metadata changes.
export const WIDGET_URI = "ui://hirefeed-opportunities/job-cards-v1.html";

// URIs the previous Hirefeed listing asked for. They are still served so this
// server can replace the existing deployment without breaking old chats.
export const LEGACY_WIDGET_URIS = Object.freeze([
  "ui://hirefeed/job-cards-v2.html",
  "ui://hirefeed/job-cards-v1.html"
]);

const WIDGET_PATH = fileURLToPath(new URL("./public/job-cards.html", import.meta.url));

function loadRequiredWidgetHtml() {
  let html;
  try {
    html = fs.readFileSync(WIDGET_PATH, "utf-8");
  } catch (error) {
    throw new Error(`Required widget HTML is missing or unreadable: ${WIDGET_PATH}`, { cause: error });
  }
  if (!html.trim()) throw new Error(`Required widget HTML is empty: ${WIDGET_PATH}`);
  return html;
}

// Loaded at import time: a server that advertises a widget must not start if it
// cannot serve the template.
export const WIDGET_HTML = loadRequiredWidgetHtml();
