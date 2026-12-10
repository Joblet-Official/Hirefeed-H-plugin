# Hirefeed Opportunities (fresh plugin submission)

This is a new ChatGPT plugin for Hirefeed, built to be submitted as a fresh listing
alongside or in place of the published "Hirefeed" plugin (1.0.2), which fails to
render its widget with `-32002 "Unknown resource"`.

It uses the same fixed, worldwide catalog of 13 Hirefeed roles, search logic, and
`search_hirefeed_roles` tool as the original. What changed:

- **New plugin identity.** Technical name `hirefeed-opportunities`, display name
  "Hirefeed Opportunities", version 1.0.0, with the Hirefeed logo, icon and brand
  colour. Build the upload with `python scripts/build-plugin-zip.py` →
  `dist/hirefeed-opportunities.zip`.
- **New widget URI namespace:** `ui://hirefeed-opportunities/job-cards-v1.html`,
  advertised through both `ui.resourceUri` and `openai/outputTemplate`.
  The old `ui://hirefeed/job-cards-v2.html` and `-v1.html` are still served, so this
  server can replace the current deployment without breaking the old listing.
- **New job cards.** The widget (`server/public/job-cards.html`) uses the Workada card
  structure (result-count pill, one-card-at-a-time carousel with keyboard
  navigation, tag pill, title, icon meta rows, summary, full-width apply button,
  no-results dismiss) in Hirefeed's black and orange colours.

## What it exposes

- `GET /api/jobs` — ordinary JSON API for browsing and searching roles.
- `GET /api/jobs/:id` — one role by stable ID.
- `GET /health` — readiness check.
- `/mcp` — stateless Streamable HTTP MCP endpoint.
- `search_hirefeed_roles` — read-only MCP tool with structured results and job-card UI.
- `GET /.well-known/openai-apps-challenge` — domain-verification endpoint once its environment value is configured.

All roles are remote, open worldwide, and independent-contractor opportunities.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm test
npm start
```

The service listens at `http://localhost:3001` by default.

## Try the ordinary API

```bash
curl 'http://localhost:3001/health'
curl 'http://localhost:3001/api/jobs?limit=3'
curl 'http://localhost:3001/api/jobs?q=software%20engineer'
curl 'http://localhost:3001/api/jobs?category=Domain%20Expert%20Review&tier=Specialist&limit=13'
curl 'http://localhost:3001/api/jobs/software-engineer-ai-trainer'
```

Supported query parameters for `GET /api/jobs`:

- `q`: optional role, skill, or keyword, up to 120 characters.
- `category`: one of the catalog categories.
- `tier`: `General` or `Specialist`.
- `limit`: integer from 1 to 13; default 8.

The catalog is worldwide; there is no country filter, and requests cannot add one.

## Test the MCP endpoint

Use MCP Inspector:

```bash
npx @modelcontextprotocol/inspector@latest
```

Choose Streamable HTTP and connect to:

```text
http://localhost:3001/mcp
```

Then list tools and call `search_hirefeed_roles`, for example with:

```json
{
  "query": "software engineer",
  "tier": "Specialist",
  "limit": 5
}
```

## Make it reachable without a custom domain

You do not need `api.hirefeed.co.in` for the development test.

### Stable hosted test URL

Deploy the private container image to a Render Web Service. Render assigns an HTTPS URL such as:

```text
https://hirefeed-jobs-mcp.onrender.com/mcp
```

Set `HIREFEED_WIDGET_DOMAIN` to the assigned HTTPS origin, without `/mcp`. Railway, Fly.io, or another Node-compatible host can provide the same kind of host-owned URL.

## Container deployment

The production image is built from `Dockerfile` and published by
`.github/workflows/publish-image.yml` to:

```text
ghcr.io/joblet-official/hirefeed-h-plugin:latest
```

Every push to `main` runs the tests, builds a Linux AMD64 image, and pushes both
`latest` and immutable commit tags to GitHub Container Registry. If the GitHub
repository secret `RENDER_DEPLOYMENT_HOOK` exists, the workflow then asks Render
to pull and deploy the latest image.

To test the container locally, start Docker Desktop and run:

```bash
docker build --platform linux/amd64 -t hirefeed-h-plugin:local .
docker run --rm -p 3001:10000 \
  -e HIREFEED_WIDGET_DOMAIN=http://localhost:3001 \
  hirefeed-h-plugin:local
```

Then open `http://localhost:3001/health`.

### Render settings

Create an image-backed **Web Service** with these values:

- Image: `ghcr.io/joblet-official/hirefeed-h-plugin:latest`
- Compute plan: `0.5c-512mb` (formerly Starter)
- Health check path: `/health`
- Environment variable `HIREFEED_WIDGET_DOMAIN`: the final Render HTTPS origin
- Environment variable `OPENAI_APPS_CHALLENGE_TOKEN`: leave unset until OpenAI provides it

Because the package is private, add a GitHub Container Registry credential in
Render using a GitHub username and a classic personal access token with
`read:packages`. After the first service deployment, copy its Render deploy hook
URL into the GitHub repository secret named `RENDER_DEPLOYMENT_HOOK`.

### Private developer-mode test

Use OpenAI Secure MCP Tunnel or another HTTPS development tunnel to expose local port 3001, then add the resulting `/mcp` URL in ChatGPT developer mode. Development tunnels are for testing only and are not sufficient for final public-directory submission.

## Current limitation in the Hirefeed application page

Each job returns a URL shaped like:

```text
https://hirefeed.co.in/apply?role=software-engineer-ai-trainer#apply
```

The current Hirefeed page does not yet read the `role` query parameter. The link reaches the application section, but the site should later read and validate the parameter to preselect the corresponding role. Its production form endpoint also needs to replace the current placeholder before real applicants use it.

## Production follow-ups

1. Replace or approve the illustrative role and pay data.
2. Make the Hirefeed form honor the `role` query parameter.
3. Connect the application form to a production backend.
4. Deploy the MCP/API service and set `HIREFEED_WIDGET_DOMAIN`.
5. Add the deployed `/mcp` URL in ChatGPT developer mode and run the test prompts.
6. Configure `OPENAI_APPS_CHALLENGE_TOKEN` only when OpenAI gives you the verification value.
7. Add rate limiting and production monitoring before public launch.

## Suggested test prompts

- Show me all Hirefeed roles.
- Find a Hirefeed role for a software engineer.
- Do you have medical review work?
- Show general language and content roles.
- Find jobs in India. Expected: explain that Hirefeed roles are remote and open worldwide, and ask which kind of role the user wants.
- Apply to the legal reviewer role. Expected: provide the Hirefeed application link; do not claim to submit an application.
