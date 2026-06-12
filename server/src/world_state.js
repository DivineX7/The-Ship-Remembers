const MAX_TEXT_LENGTH = 32;
const GRID_W = 24;
const GRID_H = 15;
const VALID_ROOMS = new Set(["Weapons", "Pilot", "Corridor", "Medbay", "Tech"]);
const VALID_SEVERITIES = new Set(["crack", "hole", "rupture"]);
const VALID_HAZARD_TYPES = new Set(["breach"]);
const VALID_ACTOR_ROLES = new Set(["Engineer", "Pilot", "Medical Doctor", "Security Officer", "Quartermaster"]);

const DEFAULT_BULKHEADS = [
  { id: "weapons_corridor", label: "Weapons/Corridor", rooms: ["Weapons", "Corridor"], cells: [{ x: 7, y: 7 }], closed: false },
  { id: "corridor_tech", label: "Corridor/Tech", rooms: ["Corridor", "Tech"], cells: [{ x: 16, y: 7 }], closed: false },
  { id: "pilot_corridor", label: "Pilot/Corridor", rooms: ["Pilot", "Corridor"], cells: [{ x: 11, y: 5 }, { x: 12, y: 5 }], closed: false },
  { id: "corridor_medbay", label: "Corridor/Medbay", rooms: ["Corridor", "Medbay"], cells: [{ x: 11, y: 9 }, { x: 12, y: 9 }], closed: false }
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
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

function intField(value, fallback, min, max) {
  return Math.trunc(clampNumber(value, fallback, min, max));
}

function defaultRoomStates() {
  const states = {};
  for (const room of VALID_ROOMS) {
    states[room] = { pressure: 100, oxygen: 100 };
  }
  return states;
}

export function createWorldState() {
  return {
    hazards: [],
    roomStates: defaultRoomStates(),
    bulkheads: clone(DEFAULT_BULKHEADS),
    nextHazardId: 1
  };
}

export function snapshotWorldState(worldState) {
  return {
    hazards: worldState.hazards.map(publicHazard),
    roomStates: clone(worldState.roomStates),
    bulkheads: worldState.bulkheads.map(publicBulkhead),
    nextHazardId: worldState.nextHazardId
  };
}

function publicHazard(hazard) {
  return clone(hazard);
}

function publicBulkhead(bulkhead) {
  return clone(bulkhead);
}

function findHazard(worldState, hazardId) {
  return worldState.hazards.find((hazard) => hazard.id === hazardId) ?? null;
}

function findHazardIndex(worldState, hazardId) {
  return worldState.hazards.findIndex((hazard) => hazard.id === hazardId);
}

function findBulkhead(worldState, bulkheadId) {
  return worldState.bulkheads.find((bulkhead) => bulkhead.id === bulkheadId) ?? null;
}

function normalizeCell(value) {
  if (value == null || typeof value !== "object") {
    return null;
  }
  const x = intField(value.x, Number.NaN, 0, GRID_W - 1);
  const y = intField(value.y, Number.NaN, 0, GRID_H - 1);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }
  return { x, y };
}

function normalizeRoom(value) {
  const room = stringField(value, "");
  return VALID_ROOMS.has(room) ? room : null;
}

function normalizeActorRole(value) {
  const role = stringField(value, "", 32);
  return VALID_ACTOR_ROLES.has(role) ? role : "";
}

function normalizeRoomState(value, fallbackRoom = "") {
  if (value == null || typeof value !== "object") {
    return null;
  }
  const room = normalizeRoom(value.room ?? fallbackRoom);
  if (room == null) {
    return null;
  }
  return {
    room,
    state: {
      pressure: clampNumber(value.pressure, 100, 0, 100),
      oxygen: clampNumber(value.oxygen, 100, 0, 100)
    }
  };
}

function applyOptionalRoomState(worldState, message, fallbackRoom) {
  const roomState = normalizeRoomState(message.room_state ?? message.roomState, fallbackRoom);
  if (roomState == null) {
    return [];
  }
  worldState.roomStates[roomState.room] = roomState.state;
  return [{ type: "room_state_updated", room: roomState.room, state: clone(roomState.state) }];
}

function allClampsSet(hazard) {
  return Array.isArray(hazard.clamps) && hazard.clamps.length >= 4 && hazard.clamps.every(Boolean);
}

function makeBreach(message, worldState) {
  const cell = normalizeCell(message.grid ?? { x: message.grid_x, y: message.grid_y });
  if (cell == null) {
    return null;
  }
  const room = normalizeRoom(message.room);
  if (room == null) {
    return null;
  }
  const severity = stringField(message.severity, "hole", 16);
  if (!VALID_SEVERITIES.has(severity)) {
    return null;
  }
  const hazardType = stringField(message.hazard_type ?? message.hazardType ?? "breach", "breach", 16);
  if (!VALID_HAZARD_TYPES.has(hazardType)) {
    return null;
  }
  const id = worldState.nextHazardId++;
  return {
    id,
    type: hazardType,
    grid: cell,
    room,
    sealed: false,
    integrity: 0,
    source: stringField(message.source, "", 32),
    severity,
    repair_stage: "align",
    patched: false,
    align: 0,
    clamps: [false, false, false, false],
    weld: 0,
    needs_engineer: false
  };
}

function handleSpawnBreach(worldState, message) {
  const hazard = makeBreach(message, worldState);
  if (hazard == null) {
    return { ok: false, error: "invalid_breach_spawn" };
  }
  worldState.hazards.push(hazard);
  return {
    ok: true,
    events: [
      { type: "hazard_spawned", hazard: publicHazard(hazard) },
      ...applyOptionalRoomState(worldState, message, hazard.room)
    ]
  };
}

function handleToggleBulkhead(worldState, message) {
  const bulkheadId = stringField(message.bulkhead_id ?? message.bulkheadId, "", 64);
  const bulkhead = findBulkhead(worldState, bulkheadId);
  if (bulkhead == null) {
    return { ok: false, error: "invalid_bulkhead" };
  }
  bulkhead.closed = typeof message.closed === "boolean" ? message.closed : !bulkhead.closed;
  return { ok: true, events: [{ type: "bulkhead_updated", bulkhead: publicBulkhead(bulkhead) }] };
}

function handleIsolateRoom(worldState, hazard) {
  const events = [];
  for (const bulkhead of worldState.bulkheads) {
    if (!bulkhead.rooms.includes(hazard.room) || bulkhead.closed) {
      continue;
    }
    bulkhead.closed = true;
    events.push({ type: "bulkhead_updated", bulkhead: publicBulkhead(bulkhead) });
  }
  return events;
}

function handleBreachAction(worldState, message) {
  const action = stringField(message.action, "", 32);
  if (action === "toggle_bulkhead") {
    return handleToggleBulkhead(worldState, message);
  }

  const hazardId = intField(message.hazard_id ?? message.hazardId, 0, 1, 1_000_000);
  const hazard = findHazard(worldState, hazardId);
  if (hazard == null || hazard.type !== "breach") {
    return { ok: false, error: "invalid_hazard" };
  }

  const events = [];
  switch (action) {
    case "isolate_room":
      events.push(...handleIsolateRoom(worldState, hazard));
      break;
    case "align_patch": {
      if (hazard.patched) {
        break;
      }
      const amount = clampNumber(message.amount, 0, 0, 75);
      hazard.align = Math.min(100, hazard.align + amount);
      if (hazard.align >= 100) {
        hazard.patched = true;
        hazard.sealed = true;
        hazard.repair_stage = "clamps";
      }
      events.push({ type: "hazard_updated", hazard: publicHazard(hazard) });
      break;
    }
    case "toggle_clamp": {
      if (!hazard.patched) {
        return { ok: false, error: "patch_required" };
      }
      const clampIndex = intField(message.clamp_index ?? message.clampIndex, -1, 0, 3);
      if (clampIndex < 0 || clampIndex > 3) {
        return { ok: false, error: "invalid_clamp" };
      }
      hazard.clamps[clampIndex] = true;
      if (allClampsSet(hazard)) {
        hazard.repair_stage = "weld";
      }
      events.push({ type: "hazard_updated", hazard: publicHazard(hazard) });
      break;
    }
    case "weld": {
      if (!allClampsSet(hazard)) {
        return { ok: false, error: "clamps_required" };
      }
      const actorRole = normalizeActorRole(message.actor_role ?? message.actorRole ?? message.role);
      const amount = clampNumber(message.amount, 0, 0, 75);
      hazard.weld = Math.min(100, hazard.weld + amount);
      if (actorRole === "Engineer") {
        hazard.needs_engineer = false;
      }
      if (hazard.weld >= 100) {
        if (actorRole === "Engineer") {
          const index = findHazardIndex(worldState, hazard.id);
          if (index !== -1) {
            worldState.hazards.splice(index, 1);
          }
          events.push({ type: "hazard_removed", hazard_id: hazard.id });
        } else {
          hazard.sealed = true;
          hazard.integrity = 40;
          hazard.patched = true;
          hazard.repair_stage = "engineer_required";
          hazard.needs_engineer = true;
          events.push({ type: "hazard_updated", hazard: publicHazard(hazard) });
        }
      } else {
        hazard.needs_engineer = false;
        events.push({ type: "hazard_updated", hazard: publicHazard(hazard) });
      }
      break;
    }
    default:
      return { ok: false, error: "invalid_breach_action" };
  }

  events.push(...applyOptionalRoomState(worldState, message, hazard.room));
  return { ok: true, events };
}

export function handleWorldMessage(worldState, message) {
  if (message == null || typeof message !== "object") {
    return { ok: false, error: "invalid_message" };
  }
  switch (message.type) {
    case "request_spawn_breach":
      return handleSpawnBreach(worldState, message);
    case "request_breach_action":
      return handleBreachAction(worldState, message);
    default:
      return { ok: false, error: "unknown_world_message" };
  }
}
