import http from "node:http";
import { WebSocketServer } from "ws";
import { createWorldState, handleWorldMessage, snapshotWorldState } from "./world_state.js";

const PORT = Number.parseInt(process.env.PORT ?? "8080", 10);
const HOST = process.env.HOST ?? "0.0.0.0";
const MAX_TEXT_LENGTH = 32;

let nextClientId = 1;
const clients = new Map();
const worldState = createWorldState();

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, clients: clients.size }));
    return;
  }

  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ ok: false, error: "not_found" }));
});

const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (req, socket, head) => {
  if (req.url !== "/ws") {
    socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
    socket.destroy();
    return;
  }

  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit("connection", ws, req);
  });
});

function send(ws, payload) {
  if (ws.readyState !== ws.OPEN) {
    return;
  }
  ws.send(JSON.stringify(payload));
}

function broadcast(payload, exceptId = null) {
  for (const [clientId, client] of clients) {
    if (clientId === exceptId) {
      continue;
    }
    send(client.ws, payload);
  }
}

function clampNumber(value, fallback, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, number));
}

function stringField(value, fallback, maxLength = MAX_TEXT_LENGTH) {
  if (typeof value !== "string") {
    return fallback;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return fallback;
  }
  return trimmed.slice(0, maxLength);
}

function boolField(value, fallback = false) {
  if (typeof value === "boolean") {
    return value;
  }
  return fallback;
}

function playerStateFromMessage(message) {
  const x = Number(message.x);
  const y = Number(message.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }

  return {
    x,
    y,
    name: stringField(message.name, "Crew"),
    role: stringField(message.role, "Engineer"),
    crew_index: Math.trunc(clampNumber(message.crew_index, 0, 0, 8)),
    state: stringField(message.state, "idle", 16),
    moving: boolField(message.moving),
    down: boolField(message.down),
    facing_x: clampNumber(message.facing_x, 0, -1, 1),
    facing_y: clampNumber(message.facing_y, 1, -1, 1),
    frame: Math.trunc(clampNumber(message.frame, 0, 0, 63)),
    color_r: clampNumber(message.color_r, 0.38, 0, 1),
    color_g: clampNumber(message.color_g, 0.79, 0, 1),
    color_b: clampNumber(message.color_b, 1.0, 0, 1)
  };
}

function snapshotFor(clientId) {
  const players = [];
  for (const [otherId, client] of clients) {
    if (otherId === clientId || client.state == null) {
      continue;
    }
    players.push({ id: otherId, ...client.state });
  }
  return players;
}

wss.on("connection", (ws) => {
  const clientId = `p${nextClientId++}`;
  clients.set(clientId, {
    id: clientId,
    ws,
    state: null,
    alive: true
  });

  send(ws, { type: "welcome", id: clientId, players: snapshotFor(clientId), worldState: snapshotWorldState(worldState) });
  send(ws, { type: "world_state", worldState: snapshotWorldState(worldState) });
  broadcast({ type: "player_joined", id: clientId }, clientId);

  ws.on("message", (rawMessage) => {
    let message;
    try {
      message = JSON.parse(rawMessage.toString());
    } catch {
      send(ws, { type: "error", error: "invalid_json" });
      return;
    }

    if (message.type === "position") {
      const playerState = playerStateFromMessage(message);
      if (playerState == null) {
        send(ws, { type: "error", error: "invalid_position" });
        return;
      }

      const client = clients.get(clientId);
      if (!client) {
        return;
      }
      client.state = playerState;
      broadcast({ type: "position", id: clientId, ...playerState }, clientId);
      return;
    }

    if (message.type === "request_spawn_breach" || message.type === "request_breach_action") {
      const result = handleWorldMessage(worldState, message);
      if (!result.ok) {
        send(ws, { type: "error", error: result.error });
        return;
      }
      for (const event of result.events ?? []) {
        broadcast(event);
      }
    }
  });

  ws.on("pong", () => {
    const client = clients.get(clientId);
    if (client) {
      client.alive = true;
    }
  });

  ws.on("close", () => {
    clients.delete(clientId);
    broadcast({ type: "player_left", id: clientId });
  });
});

const heartbeat = setInterval(() => {
  for (const [clientId, client] of clients) {
    if (!client.alive) {
      client.ws.terminate();
      clients.delete(clientId);
      broadcast({ type: "player_left", id: clientId });
      continue;
    }
    client.alive = false;
    client.ws.ping();
  }
}, 30000);

server.listen(PORT, HOST, () => {
  console.log(`SpaceShipCrewSimulator WebSocket server listening on ws://${HOST}:${PORT}/ws`);
});

function shutdown() {
  clearInterval(heartbeat);
  for (const client of clients.values()) {
    client.ws.close();
  }
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
