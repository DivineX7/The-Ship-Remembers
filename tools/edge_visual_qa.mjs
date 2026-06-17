import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9324;
const BASE = "http://127.0.0.1:5173";
const OUT_DIR = resolve("reference", "littlejs", "qa");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url, attempts = 40) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
      lastError = new Error(`${response.status} ${response.statusText}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(150);
  }
  throw lastError;
}

async function waitForOk(url, attempts = 40) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
      lastError = new Error(`${response.status} ${response.statusText}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(150);
  }
  throw lastError;
}

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const pending = new Map();
  const events = [];
  let nextId = 1;

  ws.addEventListener("message", (event) => {
    const data = JSON.parse(event.data);
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data);
      pending.delete(data.id);
    } else if (data.method) {
      events.push(data);
    }
  });

  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });

  return {
    events,
    send(method, params = {}) {
      const id = nextId;
      nextId += 1;
      ws.send(JSON.stringify({ id, method, params }));
      return new Promise((resolve) => pending.set(id, resolve));
    },
    close() {
      ws.close();
    },
  };
}

async function capture(cdp, name, url, setupExpression = "") {
  await cdp.send("Page.navigate", { url });
  await sleep(1100);
  if (setupExpression) {
    await cdp.send("Runtime.evaluate", { expression: setupExpression, awaitPromise: true });
    await sleep(350);
  }
  const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const file = join(OUT_DIR, `${name}.png`);
  await writeFile(file, Buffer.from(shot.result.data, "base64"));
  return file;
}

await mkdir(OUT_DIR, { recursive: true });

const profile = await mkdtemp(join(tmpdir(), "routine-drift-qa-"));
const edge = spawn(EDGE, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--window-size=1280,720",
  `--user-data-dir=${profile}`,
  `--remote-debugging-port=${PORT}`,
  "about:blank",
], { stdio: "ignore" });

try {
  await waitForOk(`${BASE}/`);
  await fetchJson(`http://127.0.0.1:${PORT}/json/version`);
  const tabs = await fetchJson(`http://127.0.0.1:${PORT}/json/list`);
  const page = tabs.find((tab) => tab.type === "page");
  if (!page) throw new Error("No debuggable Edge page found.");
  const cdp = await connect(page.webSocketDebuggerUrl);
  try {
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Log.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

    const files = [];
    files.push(await capture(cdp, "normal", `${BASE}/?scenario=normal&qa=1`));
    files.push(await capture(cdp, "inventory", `${BASE}/?scenario=inventory&qa=1`));
    files.push(await capture(cdp, "combat", `${BASE}/?scenario=combat&qa=1`));
    files.push(await capture(cdp, "breach", `${BASE}/?scenario=breach&qa=1`));
    files.push(await capture(cdp, "power", `${BASE}/?scenario=normal&qa=1`, `window.__routineDriftDebug.command('power')`));

    const badEvents = cdp.events.filter((event) => event.method === "Runtime.exceptionThrown"
      || (event.method === "Log.entryAdded" && ["error", "warning"].includes(event.params?.entry?.level)));

    console.log(JSON.stringify({ files, runtimeIssues: badEvents.map((event) => event.params) }, null, 2));
    if (badEvents.length) process.exitCode = 1;
  } finally {
    cdp.close();
  }
} finally {
  edge.kill();
  await Promise.race([
    new Promise((resolve) => edge.once("exit", resolve)),
    sleep(1200),
  ]);
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      await rm(profile, { recursive: true, force: true });
      break;
    } catch (error) {
      if (attempt === 5) console.warn(`Could not remove temp profile: ${error.message}`);
      await sleep(250);
    }
  }
}
