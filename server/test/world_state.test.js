import test from "node:test";
import assert from "node:assert/strict";
import { createWorldState, handleWorldMessage, snapshotWorldState } from "../src/world_state.js";

test("spawns a breach and exposes it in world snapshots", () => {
  const worldState = createWorldState();
  const result = handleWorldMessage(worldState, {
    type: "request_spawn_breach",
    grid: { x: 10, y: 10 },
    room: "Medbay",
    severity: "rupture",
    room_state: { room: "Medbay", pressure: 82, oxygen: 91 }
  });

  assert.equal(result.ok, true);
  assert.equal(worldState.hazards.length, 1);
  assert.equal(worldState.hazards[0].id, 1);
  assert.equal(worldState.hazards[0].severity, "rupture");
  assert.equal(worldState.roomStates.Medbay.pressure, 82);
  assert.equal(result.events[0].type, "hazard_spawned");

  const snapshot = snapshotWorldState(worldState);
  assert.equal(snapshot.hazards.length, 1);
  assert.equal(snapshot.nextHazardId, 2);
});

test("updates breach repair progress and removes completed breaches", () => {
  const worldState = createWorldState();
  handleWorldMessage(worldState, {
    type: "request_spawn_breach",
    grid: { x: 10, y: 10 },
    room: "Medbay",
    severity: "hole"
  });

  const align = handleWorldMessage(worldState, {
    type: "request_breach_action",
    action: "align_patch",
    hazard_id: 1,
    amount: 120
  });
  assert.equal(align.ok, true);
  assert.equal(worldState.hazards[0].align, 75);
  assert.equal(worldState.hazards[0].patched, false);

  handleWorldMessage(worldState, {
    type: "request_breach_action",
    action: "align_patch",
    hazard_id: 1,
    amount: 40
  });
  assert.equal(worldState.hazards[0].align, 100);
  assert.equal(worldState.hazards[0].patched, true);
  assert.equal(worldState.hazards[0].repair_stage, "clamps");

  for (let i = 0; i < 4; i += 1) {
    handleWorldMessage(worldState, {
      type: "request_breach_action",
      action: "toggle_clamp",
      hazard_id: 1,
      clamp_index: i
    });
  }
  assert.deepEqual(worldState.hazards[0].clamps, [true, true, true, true]);
  assert.equal(worldState.hazards[0].repair_stage, "weld");

  const firstWeld = handleWorldMessage(worldState, {
    type: "request_breach_action",
    action: "weld",
    hazard_id: 1,
    amount: 100
  });
  assert.equal(firstWeld.ok, true);
  assert.equal(firstWeld.events[0].type, "hazard_updated");
  assert.equal(worldState.hazards[0].weld, 75);

  const weld = handleWorldMessage(worldState, {
    type: "request_breach_action",
    action: "weld",
    hazard_id: 1,
    amount: 40,
    actor_role: "Pilot"
  });
  assert.equal(weld.ok, true);
  assert.equal(weld.events[0].type, "hazard_updated");
  assert.equal(worldState.hazards.length, 1);
  assert.equal(worldState.hazards[0].sealed, true);
  assert.equal(worldState.hazards[0].integrity, 40);
  assert.equal(worldState.hazards[0].needs_engineer, true);

  const engineerWeld = handleWorldMessage(worldState, {
    type: "request_breach_action",
    action: "weld",
    hazard_id: 1,
    amount: 1,
    actor_role: "Engineer"
  });
  assert.equal(engineerWeld.ok, true);
  assert.equal(engineerWeld.events[0].type, "hazard_removed");
  assert.equal(worldState.hazards.length, 0);
});

test("isolates breach rooms through bulkhead updates", () => {
  const worldState = createWorldState();
  handleWorldMessage(worldState, {
    type: "request_spawn_breach",
    grid: { x: 10, y: 10 },
    room: "Medbay",
    severity: "hole"
  });

  const result = handleWorldMessage(worldState, {
    type: "request_breach_action",
    action: "isolate_room",
    hazard_id: 1
  });

  assert.equal(result.ok, true);
  assert.equal(result.events.length, 1);
  assert.equal(result.events[0].type, "bulkhead_updated");
  assert.equal(result.events[0].bulkhead.id, "corridor_medbay");
  assert.equal(result.events[0].bulkhead.closed, true);
});

test("rejects invalid world requests without mutating state", () => {
  const worldState = createWorldState();

  const invalidSpawn = handleWorldMessage(worldState, {
    type: "request_spawn_breach",
    grid: { x: 99, y: 99 },
    room: "BadRoom",
    severity: "hole"
  });
  assert.equal(invalidSpawn.ok, false);
  assert.equal(worldState.hazards.length, 0);

  const invalidAction = handleWorldMessage(worldState, {
    type: "request_breach_action",
    action: "toggle_clamp",
    hazard_id: 404,
    clamp_index: 0
  });
  assert.equal(invalidAction.ok, false);
});
