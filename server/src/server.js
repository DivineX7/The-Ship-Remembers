import http from "node:http";
import { WebSocketServer } from "ws";

const PORT = Number.parseInt(process.env.PORT ?? "8080", 10);
const HOST = process.env.HOST ?? "0.0.0.0";

let nextClientId = 1;
const clients = new Map();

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

function snapshotFor(clientId) {
  const players = [];
  for (const [otherId, client] of clients) {
    if (otherId === clientId || client.position == null) {
      continue;
    }
    players.push({ id: otherId, x: client.position.x, y: client.position.y });
  }
  return players;
}

wss.on("connection", (ws) => {
  const clientId = `p${nextClientId++}`;
  clients.set(clientId, {
    id: clientId,
    ws,
    position: null,
    alive: true
  });

  send(ws, { type: "welcome", id: clientId, players: snapshotFor(clientId) });
  broadcast({ type: "player_joined", id: clientId }, clientId);

  ws.on("message", (rawMessage) => {
    let message;
    try {
      message = JSON.parse(rawMessage.toString());
    } catch {
      send(ws, { type: "error", error: "invalid_json" });
      return;
    }

    if (message.type !== "position") {
      return;
    }

    const x = Number(message.x);
    const y = Number(message.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      send(ws, { type: "error", error: "invalid_position" });
      return;
    }

    const client = clients.get(clientId);
    if (!client) {
      return;
    }
    client.position = { x, y };
    broadcast({ type: "position", id: clientId, x, y }, clientId);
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
