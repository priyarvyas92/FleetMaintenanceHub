#!/usr/bin/env node
/**
 * FleetMaintenanceHub driver
 *
 * Usage:
 *   node driver.mjs start      — launch backend + frontend, wait for readiness
 *   node driver.mjs stop       — kill both servers
 *   node driver.mjs screenshot — take screenshot of Angular app (saves to /tmp/fleet-screenshot.png)
 *   node driver.mjs smoke      — start, screenshot + curl backend, stop
 *   node driver.mjs status     — check if ports 5003 and 4200 are in use
 *
 * Run from repo root or any subdirectory. The script resolves paths relative to
 * the repo root (two levels above this file's directory).
 */

import { spawn, execSync, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { writeFileSync } from 'fs';

const SKILL_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SKILL_DIR, '../../..');
const BACKEND_DIR = resolve(REPO_ROOT, 'backend');
const FRONTEND_DIR = resolve(REPO_ROOT, 'frontend');
const BACKEND_PORT = 5003;
const FRONTEND_PORT = 4200;
const PID_FILE = '/tmp/fleet-pids.json';
const SCREENSHOT_PATH = '/tmp/fleet-screenshot.png';

function log(msg) { console.log(`[fleet] ${msg}`); }
function err(msg) { console.error(`[fleet] ERROR: ${msg}`); }

function curlOk(url) {
  const r = spawnSync('curl', ['-sf', '--max-time', '2', url], { stdio: 'pipe' });
  return r.status === 0;
}

async function waitForUrl(url, label, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (curlOk(url)) { log(`${label} ready at ${url}`); return; }
    await new Promise(r => setTimeout(r, 1000));
  }
  throw new Error(`${label} did not respond at ${url} within ${timeoutMs}ms`);
}

async function start() {
  // Kill anything already on these ports
  try { execSync(`lsof -ti:${BACKEND_PORT} | xargs kill -9 2>/dev/null`, { stdio: 'ignore' }); } catch {}
  try { execSync(`lsof -ti:${FRONTEND_PORT} | xargs kill -9 2>/dev/null`, { stdio: 'ignore' }); } catch {}

  log('Starting .NET backend...');
  const backend = spawn('dotnet', ['run', '--launch-profile', 'http'], {
    cwd: BACKEND_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: false,
  });
  backend.stdout.on('data', d => process.stdout.write(`[backend] ${d}`));
  backend.stderr.on('data', d => process.stderr.write(`[backend] ${d}`));

  log('Starting Angular frontend...');
  const frontend = spawn('npx', ['ng', 'serve', '--port', String(FRONTEND_PORT)], {
    cwd: FRONTEND_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: false,
  });
  frontend.stdout.on('data', d => process.stdout.write(`[frontend] ${d}`));
  frontend.stderr.on('data', d => process.stderr.write(`[frontend] ${d}`));

  writeFileSync(PID_FILE, JSON.stringify({ backend: backend.pid, frontend: frontend.pid }));

  await Promise.all([
    waitForUrl(`http://localhost:${BACKEND_PORT}/vehicles`, 'backend'),
    waitForUrl(`http://localhost:${FRONTEND_PORT}`, 'frontend', 90000),
  ]);

  log(`Both services ready. Backend: http://localhost:${BACKEND_PORT}  Frontend: http://localhost:${FRONTEND_PORT}`);
}

function stop() {
  try { execSync(`lsof -ti:${BACKEND_PORT} | xargs kill -9`, { stdio: 'ignore' }); } catch {}
  try { execSync(`lsof -ti:${FRONTEND_PORT} | xargs kill -9`, { stdio: 'ignore' }); } catch {}
  log('Servers stopped.');
}

async function screenshot() {
  let chromium;
  try {
    const pw = await import(`${SKILL_DIR}/node_modules/playwright/index.mjs`);
    chromium = pw.chromium;
  } catch {
    err('playwright not installed. Run: cd .claude/skills/run-fleet-maintenance-hub && npm install && node_modules/.bin/playwright install chromium');
    process.exit(1);
  }

  log(`Taking screenshot → ${SCREENSHOT_PATH}`);
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`http://localhost:${FRONTEND_PORT}`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.screenshot({ path: SCREENSHOT_PATH });
  const h1 = await page.textContent('h1').catch(() => '(no h1)');
  log(`Page h1: ${h1}`);
  await browser.close();
  log(`Screenshot saved: ${SCREENSHOT_PATH}`);
}

async function smokeBackend() {
  const res = execSync(`curl -sf http://localhost:${BACKEND_PORT}/vehicles`).toString();
  const data = JSON.parse(res);
  if (!Array.isArray(data)) throw new Error('unexpected response from /vehicles');
  log(`Backend smoke OK — got ${data.length} vehicle(s)`);
}

async function status() {
  const backendUp = curlOk(`http://localhost:${BACKEND_PORT}/vehicles`);
  const frontendUp = curlOk(`http://localhost:${FRONTEND_PORT}`);
  log(`Backend  :${BACKEND_PORT} → ${backendUp ? 'UP' : 'down'}`);
  log(`Frontend :${FRONTEND_PORT} → ${frontendUp ? 'UP' : 'down'}`);
}

const cmd = process.argv[2] ?? 'smoke';

switch (cmd) {
  case 'start':
    await start();
    break;

  case 'stop':
    stop();
    break;

  case 'screenshot':
    await screenshot();
    break;

  case 'smoke':
    await start();
    await smokeBackend();
    await screenshot();
    stop();
    break;

  case 'status':
    await status();
    break;

  default:
    console.log('Usage: node driver.mjs [start|stop|screenshot|smoke|status]');
    process.exit(1);
}
