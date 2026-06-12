import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import net from "node:net";
import { WebSocket } from "ws";

async function getFreePort() {
  return await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = address.port;
      server.close(() => resolve(port));
    });
  });
}

async function startServer(port) {
  const child = spawn(process.execPath, ["src/server.js"], {
    cwd: new URL("..", import.meta.url),
    env: { ...process.env, HOST: "127.0.0.1", PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"]
  });

  let output = "";
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("server_start_timeout\n" + output)), 5000);
    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
      if (output.includes("WebSocket server listening")) {
        clearTimeout(timeout);
        resolve();
      }
    });
    child.stderr.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.on("exit", (code) => {
      clearTimeout(timeout);
      reject(new Error(`server_exited_${code}\n${output}`));
    });
  });

  return child;
}

function stopServer(child) {
  if (child.exitCode == null) {
    child.kill("SIGTERM");
  }
}

async function makeClient(url) {
  const ws = new WebSocket(url);
  const messages = [];
  const waiters = [];

  ws.on("message", (raw) => {
    const message = JSON.parse(raw.toString());
    messages.push(message);
    for (let i = waiters.length - 1; i >= 0; i -= 1) {
      const waiter = waiters[i];
      if (waiter.matches(message)) {
        waiters.splice(i, 1);
        waiter.resolve(message);
      }
    }
  });

  await new Promise((resolve, reject) => {
    ws.once("open", resolve);
    ws.once("error", reject);
  });

  return {
    ws,
    send(message) {
      ws.send(JSON.stringify(message));
    },
    next(type, predicate = () => true) {
      const index = messages.findIndex((message) => message.type === type && predicate(message));
      if (index !== -1) {
        return Promise.resolve(messages.splice(index, 1)[0]);
      }
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          const seen = messages.map((message) => message.type).join(", ");
          reject(new Error(`timeout_waiting_for_${type}; seen=${seen}`));
        }, 5000);
        waiters.push({
          matches(message) {
            return message.type === type && predicate(message);
          },
          resolve(message) {
            clearTimeout(timeout);
            resolve(message);
          }
        });
      });
    },
    close() {
      ws.close();
    }
  };
}

test("server synchronizes breach lifecycle across two clients with Engineer-only final repair", async (t) => {
  const port = await getFreePort();
  const server = await startServer(port);
  t.after(() => stopServer(server));

  const url = `ws://127.0.0.1:${port}/ws`;
  const clientA = await makeClient(url);
  const clientB = await makeClient(url);
  t.after(() => {
    clientA.close();
    clientB.close();
  });

  await clientA.next("welcome");
  await clientB.next("welcome");

  clientA.send({
    type: "position",
    x: 320,
    y: 420,
    name: "Ivo",
    role: "Pilot",
    crew_index: 1,
    state: "idle",
    moving: false,
    down: false
  });
  const remotePosition = await clientB.next("position");
  assert.equal(remotePosition.role, "Pilot");
  assert.equal(remotePosition.name, "Ivo");

  clientA.send({
    type: "request_spawn_breach",
    grid: { x: 10, y: 10 },
    room: "Medbay",
    severity: "hole",
    room_state: { room: "Medbay", pressure: 88, oxygen: 92 }
  });
  const spawned = await clientB.next("hazard_spawned");
  assert.equal(spawned.hazard.id, 1);
  assert.equal(spawned.hazard.room, "Medbay");

  clientB.send({ type: "request_breach_action", action: "align_patch", hazard_id: 1, amount: 75, actor_role: "Pilot" });
  clientB.send({ type: "request_breach_action", action: "align_patch", hazard_id: 1, amount: 40, actor_role: "Pilot" });
  await clientA.next("hazard_updated", (message) => message.hazard.patched === true);

  for (let i = 0; i < 4; i += 1) {
    clientB.send({ type: "request_breach_action", action: "toggle_clamp", hazard_id: 1, clamp_index: i, actor_role: "Pilot" });
  }
  await clientA.next("hazard_updated", (message) => message.hazard.clamps.every(Boolean));

  clientB.send({ type: "request_breach_action", action: "weld", hazard_id: 1, amount: 75, actor_role: "Pilot" });
  clientB.send({ type: "request_breach_action", action: "weld", hazard_id: 1, amount: 40, actor_role: "Pilot" });
  const pilotWeld = await clientA.next("hazard_updated", (message) => message.hazard.needs_engineer === true);
  assert.equal(pilotWeld.hazard.integrity, 40);
  assert.equal(pilotWeld.hazard.repair_stage, "engineer_required");

  const lateJoiner = await makeClient(url);
  t.after(() => lateJoiner.close());
  const lateWelcome = await lateJoiner.next("welcome");
  assert.equal(lateWelcome.worldState.hazards.length, 1);
  assert.equal(lateWelcome.worldState.hazards[0].needs_engineer, true);

  clientA.send({ type: "request_breach_action", action: "weld", hazard_id: 1, amount: 1, actor_role: "Engineer" });
  const removed = await clientB.next("hazard_removed");
  assert.equal(removed.hazard_id, 1);
  await lateJoiner.next("hazard_removed", (message) => message.hazard_id === 1);
});
