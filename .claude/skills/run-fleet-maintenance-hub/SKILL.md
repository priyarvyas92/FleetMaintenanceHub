---
name: run-fleet-maintenance-hub
description: Build, run, and drive FleetMaintenanceHub. Use when asked to start the app, run it, take a screenshot, smoke-test, or interact with the running Angular frontend or .NET backend.
---

FleetMaintenanceHub is an Angular 21 frontend + ASP.NET Core 10 backend. An agent drives it via `.claude/skills/run-fleet-maintenance-hub/driver.mjs`, which launches both services and takes screenshots using Playwright Chromium.

All paths below are relative to the repo root (`FleetMaintenanceHub/`).

## Prerequisites

- .NET 10 SDK (`dotnet --version` → `10.x`)
- Node 20+ with npm (`node --version`, `npm --version`)
- Playwright Chromium (installed once into the skill dir):

```bash
cd .claude/skills/run-fleet-maintenance-hub
npm install
node_modules/.bin/playwright install chromium
```

## Setup

Frontend dependencies are already committed under `frontend/node_modules/`. If missing:

```bash
cd frontend && npm install
```

## Run (agent path)

Run from the repo root:

```bash
node .claude/skills/run-fleet-maintenance-hub/driver.mjs smoke
```

This starts both services, verifies the backend API, takes a screenshot of the Angular app at `http://localhost:4200`, and shuts everything down. Screenshot lands at `/tmp/fleet-screenshot.png`.

**Individual commands:**

| command | what it does |
|---|---|
| `smoke` | start → curl backend → screenshot frontend → stop (default) |
| `start` | launch backend (:5003) + frontend (:4200) and wait for readiness |
| `stop` | kill both processes |
| `screenshot` | take screenshot of running frontend (servers must already be up) |
| `status` | check if :5003 and :4200 are responding |

```bash
# Start services and leave them running (e.g. for manual testing)
node .claude/skills/run-fleet-maintenance-hub/driver.mjs start

# Take a fresh screenshot while services are up
node .claude/skills/run-fleet-maintenance-hub/driver.mjs screenshot

# Curl the backend directly
curl http://localhost:5003/weatherforecast

# Stop
node .claude/skills/run-fleet-maintenance-hub/driver.mjs stop
```

## Run (human path)

```bash
# Terminal 1 — backend
cd backend && dotnet run --launch-profile http

# Terminal 2 — frontend
cd frontend && npx ng serve
# → open http://localhost:4200 in browser. Ctrl-C to stop.
```

## Test

```bash
cd frontend && npx ng test
```

## Gotchas

- **HTTPS redirect warning** — the backend logs `Failed to determine the https port for redirect` on the `http` launch profile. This is harmless; the backend serves correctly on `http://localhost:5003`.
- **Port conflicts** — if a prior run crashed without cleanup, `driver.mjs start` will kill whatever is on :5003 and :4200 before relaunching.
- **Frontend takes longer than backend** — Angular's Vite dev server compiles on first start (~3-5s). The driver polls with `curl` until ready, so no fixed sleep is needed.
- **Playwright chromium must be installed separately** — `npm install` in the skill dir installs the Playwright library, but not the browser binary. Run `node_modules/.bin/playwright install chromium` once after `npm install`.
- **`index.mjs` not `index.js`** — the driver imports from `playwright/index.mjs`. Using `index.js` imports a CJS module where `chromium` is a property of the module default object, resulting in `undefined`. The `.mjs` entrypoint exports named bindings correctly.

## Troubleshooting

- **`playwright not installed` error**: run `cd .claude/skills/run-fleet-maintenance-hub && npm install && node_modules/.bin/playwright install chromium`
- **`Cannot find module` for `ng`**: frontend `node_modules` is missing — run `cd frontend && npm install`
- **`dotnet: command not found`**: install .NET 10 SDK from https://dotnet.microsoft.com/download
- **Port already in use after a crash**: `driver.mjs stop` (or `lsof -ti:5003 | xargs kill -9 && lsof -ti:4200 | xargs kill -9`)
