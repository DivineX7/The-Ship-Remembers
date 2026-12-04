import "./style.css";
import { ASSET_SOURCES, FRAME, SHEET_META } from "./assets.js";
import {
  Color,
  drawLine,
  drawRect,
  drawText,
  drawTextScreen,
  drawTile,
  engineInit,
  keyIsDown,
  keyWasPressed,
  mainCanvas,
  mainContext,
  setCanvasFixedSize,
  setCameraPos,
  setCameraScale,
  setDebugKey,
  setDebugWatermark,
  setGLEnable,
  setObjectDefaultDamping,
  setObjectDefaultFriction,
  tile,
  time,
  vec2,
  worldToScreen,
} from "littlejsengine";

const TILE = 1;
const GRID_W = 24;
const GRID_H = 15;
const HUD_WIDTH_WORLD = 6.2;
const GAME_ZOOM_STORAGE_KEY = "routine-drift-game-zoom";
const GAME_ZOOM_DEFAULT = 0.85;
const GAME_ZOOM_MIN = 0.75;
const GAME_ZOOM_MAX = 1.45;
const GAME_ZOOM_STEP = 0.05;
const UI_SCALE_STORAGE_KEY = "routine-drift-ui-scale";
const UI_SCALE_DEFAULT = 1.1;
const UI_SCALE_MIN = 1;
const UI_SCALE_MAX = 1.75;
const UI_SCALE_STEP = 0.05;
const ENEMY_VIEW_X = 23.15;
const ENEMY_VIEW_Y = 10.65;
const GAME_TITLE = "The Ship Remembers";
const BUILD = "v0.1030";
const AUTO_FIRE_DELAY = 1;
const PEACE_RECHARGE_MULTIPLIER = 100;
const SHIELD_MAX = 100;
const AUX_BOOST_DURATION = 60;
const EVASIVE_BOOST_DURATION = 120;
const POWER_TRANSFER_DURATION = 5;
const PILOT_POWER_TRANSFER_DURATION = 1;
const PEACE_POWER_TRANSFER_MIN_DURATION = 0.05;
const HEAVY_BREACH_WARNING_DURATION = 1.15;
const FIRE_SPREAD_INTERVAL = 60;
const FIRE_EXTINGUISH_DURATION = 2.4;
const FIRE_INTERACT_RANGE = 1.35;
const LOW_SHIELD_FIRE_THRESHOLD = SHIELD_MAX * 0.2;
const MACHINE_REPAIR_DURATION = 2.4;
const WEAK_SEAL_PATCH_DURATION = 2.4;
const MED_DEVICE_REVIVE_DELAY = 3;
const MED_DEVICE_REVIVE_FRACTION = 0.35;
const ROOM_OXYGEN_SLOW_DAMAGE_THRESHOLD = 35;
const ROOM_OXYGEN_FAST_DAMAGE_THRESHOLD = 15;
const ROOM_OXYGEN_CRITICAL_THRESHOLD = 5;
const ROOM_OXYGEN_SLOW_DAMAGE_RATE = 0.006;
const ROOM_OXYGEN_FAST_DAMAGE_RATE = 0.016;
const ROOM_OXYGEN_ZERO_DAMAGE_RATE = 0.034;
const OXYGEN_TUNNEL_RAMP_DURATION = 30;
const BREACH_OPEN_DAMAGE_RANGE = 2.05;
const BREACH_OPEN_DAMAGE = {
  crack: 6,
  hole: 10,
  rupture: 14,
};
const BREACH_SYSTEM_DAMAGE_RANGE = 2;
const BREACH_ADJACENT_SYSTEM_DAMAGE = 100;
const BREACH_NEAR_SYSTEM_DAMAGE = 45;
const BREACH_SEVERITIES = ["crack", "hole", "rupture"];
const OPEN_BREACH_LEAK_MULTIPLIER = 2;
const WEAK_SEAL_REOPEN_WEIGHT = 1.5;
const balance = {
  breachPressureDrain: 7.2,
  breachOxygenDrain: 4.4,
  fireOxygenDrain: 1.8,
  fireSystemDamage: 2.2,
  weaponChargeBase: 20,
  enemyStandardDamage: 9,
  enemyHeavyDamage: 14,
  starfield: true,
};

const galaxyNodeTemplates = [
  { type: "wreck", label: "Wreck", detail: "Salvage with hazard risk" },
  { type: "distress", label: "Distress", detail: "Known signal, uncertain source" },
  { type: "raider", label: "Raider", detail: "Standard combat contact" },
  { type: "shop", label: "Shop", detail: "Trade route cache" },
  { type: "faction", label: "Faction Encounter", detail: "Accord, Alternative, or Pirate contact" },
  { type: "heavy", label: "Heavy Raider", detail: "High-risk combat" },
];

const enemyTypeDefs = {
  pirate_scout: {
    label: "Pirate Scout",
    scannerLabel: "PIRATE SCOUT",
    frame: FRAME.enemyTypes.pirateScout,
    hull: 62,
    damage: 7,
    fireTimer: 3.35,
    reward: 4,
    researchReward: 1,
    log: "Pirate scout contact. Fast and lightly armored.",
  },
  corsair_raider: {
    label: "Corsair Raider",
    scannerLabel: "CORSAIR RAIDER",
    frame: FRAME.enemyTypes.corsairRaider,
    hull: 90,
    damage: balance.enemyStandardDamage,
    fireTimer: 3.8,
    reward: 6,
    researchReward: 1,
    log: "Corsair raider contact. Weapons free.",
  },
  breach_cutter: {
    label: "Breach Cutter",
    scannerLabel: "BREACH CUTTER",
    frame: FRAME.enemyTypes.breachCutter,
    hull: 115,
    damage: 11,
    fireTimer: 3.05,
    reward: 8,
    researchReward: 2,
    heavyImpact: true,
    breachWarning: true,
    breachChance: 0.85,
    log: "Breach cutter contact. Breaching shot armed.",
  },
  scrap_hulk: {
    label: "Scrap Hulk",
    scannerLabel: "SCRAP HULK",
    frame: FRAME.enemyTypes.scrapHulk,
    hull: 165,
    damage: 7,
    fireTimer: 4.8,
    reward: 13,
    researchReward: 2,
    log: "Scrap hulk contact. Slow target, heavy salvage.",
  },
  accord_patrol_cutter: {
    label: "Accord Patrol Cutter",
    scannerLabel: "ACCORD PATROL",
    frame: FRAME.enemyTypes.accordPatrolCutter,
    hull: 110,
    damage: 10,
    fireTimer: 3.7,
    reward: 7,
    researchReward: 2,
    log: "Accord patrol cutter challenged the warrant.",
  },
  alternative_gunboat: {
    label: "Alternative Gunboat",
    scannerLabel: "ALT GUNBOAT",
    frame: FRAME.enemyTypes.alternativeGunboat,
    hull: 78,
    damage: 8,
    fireTimer: 2.75,
    reward: 7,
    researchReward: 1,
    log: "Alternative gunboat contact. Fast attack profile.",
  },
  blockade_frigate_boss: {
    label: "Blockade Frigate",
    scannerLabel: "BLOCKADE FRIGATE",
    frame: FRAME.enemyTypes.blockadeFrigate,
    hull: 190,
    damage: balance.enemyHeavyDamage,
    fireTimer: 2.85,
    reward: 18,
    researchReward: 4,
    heavyImpact: true,
    breachWarning: true,
    breachChance: 0.9,
    boss: true,
    log: "Blockade frigate on the exit lane. Hold together.",
  },
};

const enemyDebugTypes = [
  "pirate_scout",
  "corsair_raider",
  "breach_cutter",
  "scrap_hulk",
  "accord_patrol_cutter",
  "alternative_gunboat",
  "blockade_frigate_boss",
];

const crewRoles = [
  { key: "engineer", name: "Mara", role: "Engineer", color: "#58d68d", maxHp: 150, skill: "Repairs breaches permanently without Patch Kits" },
  { key: "pilot", name: "Ivo", role: "Pilot", color: "#61a8ff", maxHp: 80, skill: "Improves evade readiness and switches power faster" },
  { key: "doctor", name: "Nia", role: "Medical Droid", color: "#69f0d2", maxHp: 80, skill: "Droid medic. Slowly heals crew, self-repairs faster, needs no oxygen" },
  { key: "quartermaster", name: "Sera", role: "Quartermaster", color: "#f0c45a", maxHp: 100, skill: "Doubles loot from fights and salvage" },
];

const POWER_SYSTEM_KEYS = ["lifeSupport", "shields", "engines", "weapons", "medbay"];
const POWER_SYSTEM_LABELS = {
  lifeSupport: "Life Support",
  shields: "Shields",
  engines: "Engines",
  weapons: "Weapons",
  medbay: "Medbay",
};
const POWER_TRANSFER_POPUP_DURATION = 2;
const UPGRADE_DEFS = [
  {
    id: "fireInsulation",
    label: "Fire-Retardant Insulation",
    costResearchData: 3,
    duration: 1,
    summary: "Fire oxygen drain and system damage reduced by 50%.",
    description: "Fire oxygen drain and nearby system damage are reduced by 50%.",
  },
  {
    id: "reinforcedBulkheads",
    label: "Reinforced Bulkheads",
    costResearchData: 4,
    duration: 1,
    summary: "Breach oxygen loss reduced by 50%.",
    description: "Hull breaches still depressurize rooms, but oxygen escapes 50% slower.",
  },
  {
    id: "emergencySealantFoam",
    label: "Emergency Sealant Foam",
    costResearchData: 5,
    duration: 1,
    summary: "Once per encounter, auto-seals a breach or locks down a fire room.",
    description: "Once per encounter, the first hull breach is sealed as a weak seal and all connected bulkheads lock instantly. A fire start also triggers the bulkhead lockdown.",
  },
  {
    id: "salvageEye",
    label: "Salvage Eye",
    costResearchData: 4,
    duration: 1,
    summary: "Scrap, Parts, and Metal rewards increased by 25%.",
    description: "Fight and wreck salvage yields 25% more Scrap, Parts, and Metal. Quartermaster loot bonuses still stack.",
  },
  {
    id: "familiarRoute",
    label: "Familiar Route",
    costResearchData: 3,
    duration: 1,
    summary: "Reveals one hidden danger on nearby Galaxy Map choices.",
    description: "Available Galaxy Map choices reveal hidden dangers such as fire risk, breach risk, ambushes, or system interference.",
  },
  {
    id: "evasivePattern",
    label: "Evasive Pattern",
    costResearchData: 4,
    duration: 1,
    summary: "+10% evasion, plus +15% more while the Pilot is at the Pilot Console.",
    description: "The ship gains +10% evasion. If the active Pilot is at the Pilot Console, evasion gains another +15%. Existing dodge limits still apply.",
  },
  {
    id: "bypassWiring",
    label: "Bypass Wiring",
    costResearchData: 5,
    duration: 1,
    summary: "Once per encounter, the first disabled system restores to 50%.",
    description: "Once per encounter, the first ship system that reaches 0% HP is automatically restored to 50% HP.",
  },
];
const UPGRADE_DEF_BY_ID = Object.fromEntries(UPGRADE_DEFS.map((def) => [def.id, def]));
const SALVAGE_EYE_LOOT_ITEMS = new Set(["scrap", "parts", "metal"]);
const SHOP_STOCK_DEFAULTS = {
  metal: 3,
  parts: 3,
  med_gel: 2,
  patch_kit: 1,
  research_data: 3,
};
const SHOP_ITEMS = [
  { item: "metal", buy: 5, sell: 3 },
  { item: "parts", buy: 4, sell: 2 },
  { item: "med_gel", buy: 5, sell: 2 },
  { item: "patch_kit", buy: 9, sell: 4 },
  { item: "research_data", buy: 8, sell: 4 },
];
const SHOP_ITEM_BY_ID = Object.fromEntries(SHOP_ITEMS.map((entry) => [entry.item, entry]));

const floorSeam = hexColor("#333b40");
const defaultFloor = hexColor("#4b5359");
const roomFloorColors = {
  Bridge: hexColor("#4b585e"),
  Weapons: hexColor("#4d535a"),
  Medbay: hexColor("#4b5855"),
  "Main Corridor": hexColor("#51595e"),
  Workshop: hexColor("#56534d"),
  Engineering: hexColor("#4e5059"),
  Engines: hexColor("#4c535e"),
};

const rooms = [
  { name: "Bridge", x: 10, y: 1, w: 4, h: 3, labelOffset: [1, 0] },
  { name: "Weapons", x: 5, y: 4, w: 5, h: 4 },
  { name: "Medbay", x: 14, y: 3, w: 5, h: 4 },
  { name: "Main Corridor", x: 10, y: 4, w: 4, h: 7, labelOffset: [0.58, -0.2] },
  { name: "Workshop", x: 4, y: 10, w: 6, h: 4 },
  { name: "Engineering", x: 14, y: 8, w: 6, h: 5, labelOffset: [0, 1.15] },
  { name: "Engines", x: 10, y: 11, w: 4, h: 3 },
];

const systems = [
  { key: "reactor", label: "Reactor", room: "Engineering", x: 16, y: 10, kind: "power" },
  { key: "scrap_processor", label: "Processor", room: "Workshop", x: 6, y: 11, kind: "craft" },
  { key: "crafting_table", label: "Research", room: "Workshop", x: 8, y: 12, kind: "craft" },
  { key: "pilot", label: "Pilot Console", room: "Bridge", x: 11, y: 2, kind: "pilot" },
  { key: "weapons", label: "Weapons", room: "Weapons", x: 7, y: 5, kind: "weapon" },
  { key: "shields", label: "Shields", room: "Engineering", x: 18, y: 9, kind: "power" },
  { key: "life_support", label: "Life Support", room: "Medbay", x: 17, y: 4, kind: "power" },
  { key: "engines", label: "Engines", room: "Engines", x: 11, y: 12, kind: "power" },
  { key: "medbay", label: "Med Device", room: "Medbay", x: 15, y: 5, kind: "heal" },
];

const breachCells = [
  { x: 10, y: 2, room: "Bridge" },
  { x: 5, y: 6, room: "Weapons" },
  { x: 18, y: 4, room: "Medbay" },
  { x: 4, y: 12, room: "Workshop" },
  { x: 19, y: 10, room: "Engineering" },
  { x: 12, y: 13, room: "Engines" },
];

const bulkheads = [
  { id: "bridge_corridor", label: "Bridge/Corridor", rooms: ["Bridge", "Main Corridor"], cells: [{ x: 11, y: 3 }, { x: 12, y: 3 }], vertical: true, closed: false },
  { id: "weapons_corridor", label: "Weapons/Corridor", rooms: ["Weapons", "Main Corridor"], cells: [{ x: 9, y: 5 }], closed: false },
  { id: "corridor_medbay", label: "Corridor/Medbay", rooms: ["Main Corridor", "Medbay"], cells: [{ x: 14, y: 5 }], closed: false },
  { id: "corridor_workshop", label: "Corridor/Workshop", rooms: ["Main Corridor", "Workshop"], cells: [{ x: 9, y: 10 }], closed: false },
  { id: "corridor_engineering", label: "Corridor/Engineering", rooms: ["Main Corridor", "Engineering"], cells: [{ x: 14, y: 9 }], closed: false },
  { id: "corridor_engines", label: "Corridor/Engines", rooms: ["Main Corridor", "Engines"], cells: [{ x: 11, y: 11 }, { x: 12, y: 11 }], vertical: true, closed: false },
];

const chairs = [
  { x: 11, y: 2, facing: "up" },
  { x: 12, y: 2, facing: "up" },
  { x: 6, y: 6, facing: "right" },
  { x: 8, y: 6, facing: "left" },
  { x: 15, y: 6, facing: "right" },
  { x: 18, y: 10, facing: "left" },
];

const storageCrateDefs = [
  { label: "Workshop Storage", x: 4, y: 10 },
];

const crateStacks = [
  ...storageCrateDefs.map((crate, index) => ({
    x: crate.x,
    y: crate.y,
    color: "#5c6876",
    storageIndex: index,
  })),
];

const vents = [
  { x: 10, y: 2 },
  { x: 6, y: 4 },
  { x: 18, y: 3 },
  { x: 11, y: 8 },
  { x: 19, y: 12 },
];

const pipeRuns = [
  { from: { x: 11, y: 4 }, to: { x: 11, y: 10 }, color: "#9e7436" },
  { from: { x: 12, y: 4 }, to: { x: 12, y: 12 }, color: "#4a88d2" },
  { from: { x: 14, y: 4 }, to: { x: 17, y: 4 }, color: "#43917d" },
  { from: { x: 14, y: 10 }, to: { x: 18, y: 10 }, color: "#46aabe" },
  { from: { x: 6, y: 11 }, to: { x: 8, y: 11 }, color: "#8a6a3d" },
];

const warningStripes = [
  { from: { x: 10, y: 7 }, to: { x: 13, y: 7 } },
  { from: { x: 15, y: 10 }, to: { x: 18, y: 10 } },
  { from: { x: 10, y: 12 }, to: { x: 13, y: 12 } },
];

const repairPlates = [
  { x: 14, y: 4, w: 0.74, h: 0.42, color: "#69717a" },
  { x: 5, y: 10, w: 0.82, h: 0.5, color: "#5a646c" },
  { x: 18, y: 8, w: 0.86, h: 0.42, color: "#6d5f4a" },
  { x: 10, y: 3, w: 0.78, h: 0.46, color: "#4f5d68" },
];

const scorchMarks = [
  { x: 17, y: 10, w: 1.2, h: 0.78 },
  { x: 11, y: 12, w: 1.0, h: 0.7 },
  { x: 8, y: 5, w: 0.84, h: 0.62 },
];

const sealedPanels = [
  { x: 18, y: 3 },
  { x: 4, y: 13 },
];

const fadedMarkings = [
  { text: "L-73", x: 11.5, y: 4.65, size: 0.22 },
  { text: "OLD WATCH", x: 6.8, y: 10.55, size: 0.16 },
];

const SHIP_MAP = buildShipMap();
const WALKABLE_CELLS = buildWalkableCells();
const STARFIELD = buildStarfield(96);

let state;
let hud;
let lastHudSignature = "";
let lastHudUpdate = -1;
let cameraWorldPos = vec2(12.85, 7.5);
let cameraWorldScale = 44;
let gameZoom = readStoredGameZoom();
let uiScale = readStoredUiScale();
const pressedKeys = new Set();
const heldKeys = new Set();
let audioContext = null;
let soundEnabled = true;
let audioUnlocked = false;
let sfxVolume = 0.5;
let musicVolume = 0.5;
let sfxLastNonzeroVolume = 0.5;
let musicLastNonzeroVolume = 0.5;
let musicPulseTimer = 0;
let alarmPulseTimer = 0;
let processorLoopTimer = 0;
let musicPlayer = null;
let currentMusicKey = "";
let currentMusicSource = "";
let currentMusicRequestedStartTime = 0;
let breachSoundPlayer = null;
const musicTrackIndexByKey = {
  intro: 0,
  peace: 0,
  battle: 0,
  win: 0,
};
const musicResumeStateByKey = {
  peace: { source: "", time: 0 },
  battle: { source: "", time: 0 },
};
const RESUMABLE_MUSIC_KEYS = new Set(["peace", "battle"]);
const AUDIO_PROFILE = "suno-music-assets-1";
const UI_SCREEN = {
  title: "title",
  playing: "playing",
  paused: "paused",
  tutorialRestart: "tutorial-restart",
  options: "options",
  debug: "debug",
  credits: "credits",
  gameover: "gameover",
};
const STORY_INTRO_SLIDES = [
  {
    image: "/assets/graphics/high_sovereign_funeral_command_hall.png",
    title: "THE HIGH SOVEREIGN IS DEAD",
    body: "The command halls fall silent. The old order has lost its center.",
  },
  {
    image: "/assets/graphics/accord_breaking_apart_grimdark_2d.png",
    title: "THE ACCORD IS BREAKING APART",
    body: "Houses, patrols, trade offices, and frontier stations all claim the same dying lanes.",
  },
  {
    image: "/assets/graphics/accord_breaking_apart_grimdark_2d_v2.png",
    title: "THE LANES ARE AT WAR",
    body: "The Alternative fights the Accord while pirates raid the gaps. Your ship carries an old Lane Warrant. Keep the route alive.",
  },
];
const TUTORIAL_SLIDES = [
  {
    title: "Ship Control",
    body: [
      "Move through the real ship and use nearby systems with E.",
      "Open the character pack with Tab. Crisis work happens in real time.",
    ],
    keys: "Move: WASD or arrows | Use: E | Inventory: Tab",
  },
  {
    title: "Reactor",
    body: [
      "The Reactor keeps ship systems powered.",
      "Boosting it gives temporary extra output, but damaged systems still need repair.",
    ],
    focusSystems: ["reactor"],
  },
  {
    title: "Pilot Console / Power",
    body: [
      "Use + and - to route reactor output into ship systems.",
      "Auto fire, Evasive, Event, Shop, and Galaxy Map live here.",
      "Outside combat, Shields, Weapons, and power switching recover very fast.",
    ],
    panel: "power",
    focusSystems: ["pilot"],
  },
  {
    title: "Shields / Weapons / Engines",
    body: [
      "Shields absorb hits. Weapons charge shots. Engines improve dodge.",
      "Power level changes how well each system performs.",
    ],
    focusSystems: ["shields", "weapons", "engines"],
  },
  {
    title: "Life Support",
    body: [
      "Life Support keeps room oxygen stable.",
      "Fire and hull breaches drain oxygen and make rooms dangerous for organic crew.",
    ],
    focusSystems: ["life_support"],
  },
  {
    title: "Med Device",
    body: [
      "The Med Device heals living crew when it has power.",
      "Down crew auto-revive here after a short delay if the device is powered and working.",
    ],
    focusSystems: ["medbay"],
  },
  {
    title: "Processor",
    body: [
      "The Processor turns Scrap into Metal and crafts Patch Kits from Metal.",
      "Load materials, queue +1/+5/+10 or Unlimited, then unload finished items.",
    ],
    panel: "processor",
    focusSystems: ["scrap_processor"],
  },
  {
    title: "Research / Upgrades",
    body: [
      "Research uses Accord Research Data from the Research Bay.",
      "Installed upgrades appear at the Pilot Console.",
    ],
    panel: "research",
    focusSystems: ["crafting_table"],
  },
  {
    title: "Fire and Hull Breaches",
    body: [
      "Fire drains room oxygen and damages nearby machines.",
      "Breaches pull oxygen and pressure from the room.",
      "Engineers can finish permanent breach repairs. Other roles need Patch Kits for a permanent fix.",
    ],
    preview: "hazards",
  },
  {
    title: "Loot / Storage",
    body: [
      "Loot can end up in the character pack, ship storage, or machine bays.",
      "Use crates and inventory slots to move items before the next jump.",
    ],
    panel: "inventory_storage",
    focusSystems: ["scrap_processor", "crafting_table"],
  },
  {
    title: "Galaxy Map",
    body: [
      "Choose connected route nodes to move through the sector.",
      "Events, shops, wrecks, and the boss route all resolve from here.",
      "Familiar Route reveals extra warning badges on dangerous choices.",
    ],
    panel: "galaxy",
    focusSystems: ["pilot"],
  },
  {
    title: "Ready",
    body: [
      "Keep the reactor alive.",
      "Repair what breaks.",
      "Lock the jump vector before the lane collapses.",
    ],
  },
];
// These lessons observe the same controls and completed jobs used during a run.
const SHIP_DRILLS = [
  { id: "fire", title: "Fire drill", hint: "Move with WASD or arrows. Stand beside the Bridge fire, press E and stay until it is out.", done: () => !firstRunDrillFire() },
  { id: "pack", title: "Character pack", hint: "Press Tab to open your pack. This is what your crew member carries.", done: () => state.inventoryOpen },
  { id: "power", title: "Route power", target: "pilot", panel: "power", hint: "Use the Pilot Console (E). Click + beside Medbay to power its Med Device.", done: () => state.power.medbay > 0 },
  { id: "oxygen", title: "Restore life support", target: "life_support", hint: "Life Support is offline. Follow the arrow to Medbay and press E at the machine to repair it.", done: () => systemHealth("life_support") > 0 },
  { id: "heal", title: "Treat the crew", target: "medbay", hint: "Use the powered Med Device (E) to treat a practice injury." },
  { id: "reactor", title: "Boost the reactor", target: "reactor", hint: "Use the Reactor in Engineering (E). Finish the boost to gain temporary power.", done: () => state.reactorBoostTimer > 0 },
  { id: "shields", title: "Raise shields", target: "shields", hint: "Press E at Shields and finish the boost to improve shield recharge.", done: () => state.shieldBoostTimer > 0 },
  { id: "engines", title: "Improve dodge", target: "engines", hint: "Use Engines (E) and finish the boost to increase your chance to dodge.", done: () => state.engineBoostTimer > 0 },
  { id: "metal", title: "Process scrap", target: "scrap_processor", panel: "processor", hint: "Open the Workshop Processor (E). Under Craft Metal, queue +1 and let it finish.", done: () => state.scrapProcessor.processed > 0 },
  { id: "kit", title: "Craft a patch kit", target: "scrap_processor", panel: "processor", hint: "At the same Processor, queue +1 under Craft Patch Kit. It uses the Metal you made.", done: () => state.patchKitCrafter.processed > 0 },
  { id: "unload", title: "Collect the kit", target: "scrap_processor", panel: "processor", hint: "Unload the finished kit from the Machine Bay, or double-click its slot to take it.", done: () => countItemInSlots(scrapProcessorInventorySlots(), "patch_kit") === 0 },
  { id: "research", title: "Install an upgrade", target: "crafting_table", panel: "crafting", hint: "Use Research (E) and choose an upgrade. It uses the Research Data in Workshop Storage automatically.", done: () => installedUpgrades().length > 0 },
  { id: "breach", title: "Seal the hull", hint: "Find the practice breach in Weapons. Press E when the marker is green. Finish with a seal or a carried kit.", done: () => !state.breach },
  { id: "jump", title: "Ready for your first jump", target: "pilot", panel: "power", hint: "Use the Pilot Console (E), open Galaxy Map, select a connected destination and confirm to start the real run." },
];
const INVENTORY_MAX_STACK = 99;
const INVENTORY_CLICK_DELAY = 180;
const INVENTORY_DRAG_THRESHOLD = 6;
const BREACH_PRIMARY_ACTION_COOLDOWN = 0.28;
const PATCH_KIT_METAL_COST = 1;
const BULKHEAD_CLOSE_DURATION = 2;
const ROUTE_LIGHT_DURATION = 1.65;
const ROUTE_BLOCKED_DURATION = 1.45;

let inventorySlotClickTimer = 0;
let inventoryDragCandidate = null;
let inventoryDragging = null;
let suppressInventoryClick = false;
let popupDragState = null;
let zoomDragState = null;
let suppressPointerCommandClick = "";
let suppressPointerCommandClickUntil = 0;

const itemMeta = {
  scrap: {
    label: "Scrap",
    frame: FRAME.inventoryItems.scrap,
    tooltip: "Raw salvage and station currency. Process Scrap into Metal at the Scrap Processor. Metal can be used to craft Patch Kits.",
  },
  metal: {
    label: "Metal",
    frame: FRAME.inventoryItems.metal,
    tooltip: "Metal - processed material. Use it in the Processor Machine Bay to craft Patch Kits.",
  },
  parts: {
    label: "Parts",
    frame: FRAME.inventoryItems.parts,
    tooltip: "Parts - machine components used for repairs and emergency fabrication.",
  },
  patch_kit: {
    label: "Patch Kit",
    frame: FRAME.inventoryItems.patchKit,
    tooltip: "Patch Kit - emergency hull repair kit. Use near a breach or from the inventory.",
  },
  med_gel: {
    label: "Med-Gel",
    frame: FRAME.inventoryItems.medGel,
    tooltip: "Med-Gel - stabilizes injured crew in the Medbay loop.",
  },
  research_data: {
    label: "Accord Research Data",
    frame: FRAME.inventoryItems.blueprint,
    tooltip: "Encrypted Accord service data. Used to research ship upgrades. Found in old caches, anomalies, wreck codes, and station markets.",
  },
  capacitor: {
    label: "Capacitor",
    frame: FRAME.inventoryItems.capacitor,
    tooltip: "Capacitor - stored power component for later system upgrades.",
  },
};

const AUDIO_MUSIC = {
  intro: [
    "/assets/audio/music/clean/Dead Warrant Drift.mp3",
  ],
  peace: [
    "/assets/audio/music/clean/Starship Chapel 2 peace.mp3",
    "/assets/audio/music/clean/Starship Chapel peace 3.mp3",
  ],
  battle: [
    "/assets/audio/music/clean/Cathedral Kill Battle.mp3",
    "/assets/audio/music/clean/Cathedral Kill Battle 2.mp3",
  ],
  win: [
    "/assets/audio/music/clean/Iron Reliquary Win.mp3",
  ],
};

const AUDIO_SFX = {
  click: "/assets/audio/sfx/next_pack/01_ui_click.wav",
  start: "/assets/audio/sfx/jump_execute.wav",
  map: "/assets/audio/sfx/galaxy_map_open.wav",
  mapClose: "/assets/audio/sfx/galaxy_map_close.wav",
  bulkheadClose: "/assets/audio/sfx/power_click.wav",
  bulkheadOpen: "/assets/audio/sfx/next_pack/02_map_open.wav",
  weapon: "/assets/audio/sfx/weapon_ready.wav",
  shield: "/assets/audio/sfx/next_pack/08_shield_recharge_complete.wav",
  hullHit: "/assets/audio/sfx/next_pack/10_hull_critical_alarm.wav",
  breach: "/assets/audio/sfx/diff_style-hull-breach-542275.mp3",
  breachSealed: "/assets/audio/sfx/breach_sealed.wav",
  fire: "/assets/audio/sfx/fire_start.wav",
  fireOut: "/assets/audio/sfx/fire_out.wav",
  spark: "/assets/audio/sfx/anomaly_pulse.wav",
  critical: "/assets/audio/sfx/error_buzz.wav",
  processor: "/assets/audio/sfx/scrap_processor_start.wav",
  processorDone: "/assets/audio/sfx/scrap_processor_done.wav",
  crewHit: "/assets/audio/sfx/crew_injured.wav",
  crewHealed: "/assets/audio/sfx/crew_healed.wav",
  repair: "/assets/audio/sfx/repair_done.wav",
  craft: "/assets/audio/sfx/crafting_success.wav",
  reward: "/assets/audio/sfx/reward_popup.wav",
  win: "/assets/audio/sfx/sector_cleared.wav",
  loss: "/assets/audio/sfx/boss_warning.wav",
  bossReveal: "/assets/audio/sfx/boss_node_reveal.wav",
  warningIncomingEnemy: "/assets/audio/sfx/warning_incoming_enemy.wav",
  galaxySelect: "/assets/audio/sfx/galaxy_node_select.wav",
  galaxyHover: "/assets/audio/sfx/galaxy_node_hover.wav",
  galaxyJumpStart: "/assets/audio/sfx/galaxy_jump_start.wav",
  galaxyJumpArrive: "/assets/audio/sfx/galaxy_jump_arrive.wav",
  jumpSelect: "/assets/audio/sfx/jump_select.wav",
  jumpExecute: "/assets/audio/sfx/jump_execute.wav",
  shop: "/assets/audio/sfx/shop_open.wav",
  distress: "/assets/audio/sfx/distress_signal.wav",
  faction: "/assets/audio/sfx/faction_checkpoint.wav",
  upgrade: "/assets/audio/sfx/upgrade_installed.wav",
  inventoryOpen: "/assets/audio/sfx/inventory_open.wav",
  inventoryClose: "/assets/audio/sfx/inventory_close.wav",
  inventoryInvalid: "/assets/audio/sfx/inventory_invalid.wav",
  inventorySlot: "/assets/audio/sfx/inventory_slot_select.wav",
  itemPickup: "/assets/audio/sfx/item_pickup.wav",
  itemTransfer: "/assets/audio/sfx/item_transfer.wav",
  shipStorage: "/assets/audio/sfx/ship_storage_update.wav",
  craftingOpen: "/assets/audio/sfx/crafting_open.wav",
  storyPopup: "/assets/audio/sfx/story_popup_open.wav",
  crewSelected: "/assets/audio/sfx/next_pack/04_crew_selected.wav",
  taskStarted: "/assets/audio/sfx/next_pack/05_task_started.wav",
  taskCancelled: "/assets/audio/sfx/next_pack/06_task_cancelled.wav",
  oxygenAlarm: "/assets/audio/sfx/next_pack/09_oxygen_low_alarm.wav",
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeGameZoom(value) {
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) return GAME_ZOOM_DEFAULT;
  const stepped = Math.round(number / GAME_ZOOM_STEP) * GAME_ZOOM_STEP;
  return Math.round(clamp(stepped, GAME_ZOOM_MIN, GAME_ZOOM_MAX) * 100) / 100;
}

function readStoredGameZoom() {
  if (typeof window === "undefined") return GAME_ZOOM_DEFAULT;
  try {
    const storage = window.localStorage;
    return storage ? normalizeGameZoom(storage.getItem(GAME_ZOOM_STORAGE_KEY)) : GAME_ZOOM_DEFAULT;
  } catch {
    return GAME_ZOOM_DEFAULT;
  }
}

function saveGameZoom() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(GAME_ZOOM_STORAGE_KEY, String(gameZoom));
  } catch {
    // Local storage can be unavailable in privacy-restricted browser contexts.
  }
}

function normalizeUiScale(value) {
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) return UI_SCALE_DEFAULT;
  const stepped = Math.round(number / UI_SCALE_STEP) * UI_SCALE_STEP;
  return Math.round(clamp(stepped, UI_SCALE_MIN, UI_SCALE_MAX) * 100) / 100;
}

function readStoredUiScale() {
  if (typeof window === "undefined") return UI_SCALE_DEFAULT;
  try {
    const storage = window.localStorage;
    return storage ? normalizeUiScale(storage.getItem(UI_SCALE_STORAGE_KEY)) : UI_SCALE_DEFAULT;
  } catch {
    return UI_SCALE_DEFAULT;
  }
}

function saveUiScale() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(UI_SCALE_STORAGE_KEY, String(uiScale));
  } catch {
    // Local storage can be unavailable in privacy-restricted browser contexts.
  }
}

function invalidateHud() {
  lastHudSignature = "";
  lastHudUpdate = -1;
}

function gameZoomPercent() {
  return Math.round(gameZoom * 100);
}

function gameZoomRatio() {
  return clamp((gameZoom - GAME_ZOOM_MIN) / (GAME_ZOOM_MAX - GAME_ZOOM_MIN), 0, 1);
}

function uiScalePercent() {
  return Math.round(uiScale * 100);
}

function uiScaleRatio() {
  return clamp((uiScale - UI_SCALE_MIN) / (UI_SCALE_MAX - UI_SCALE_MIN), 0, 1);
}

function uiViewportWidth() {
  return typeof window === "undefined" ? 0 : window.innerWidth / uiScale;
}

function uiViewportHeight() {
  return typeof window === "undefined" ? 0 : window.innerHeight / uiScale;
}

function screenToUi(value) {
  return value / uiScale;
}

function applyUiScale() {
  if (!hud) return;
  hud.style.setProperty("--ui-scale", uiScale.toFixed(2));
  hud.style.setProperty("--ui-scale-inverse", (1 / uiScale).toFixed(4));
}

function updateGameZoomReadout() {
  if (!hud) return;
  hud.querySelectorAll("[data-zoom-value]").forEach((element) => {
    element.textContent = `${gameZoomPercent()}%`;
  });
  hud.querySelectorAll("[data-zoom-track]").forEach((element) => {
    element.style.setProperty("--zoom-ratio", gameZoomRatio().toFixed(3));
    element.setAttribute("aria-valuenow", String(gameZoomPercent()));
  });
}

function updateUiScaleReadout() {
  if (!hud) return;
  hud.querySelectorAll("[data-ui-scale-value]").forEach((element) => {
    element.textContent = `${uiScalePercent()}%`;
  });
  hud.querySelectorAll("[data-ui-scale-track]").forEach((element) => {
    element.style.setProperty("--zoom-ratio", uiScaleRatio().toFixed(3));
    element.setAttribute("aria-valuenow", String(uiScalePercent()));
  });
}

function setGameZoom(value, refreshHud = false) {
  const next = normalizeGameZoom(value);
  gameZoom = next;
  saveGameZoom();
  applyCamera();
  clampOpenPopupsToViewport();
  updateGameZoomReadout();
  if (refreshHud) invalidateHud();
}

function setUiScale(value, refreshHud = false) {
  uiScale = normalizeUiScale(value);
  saveUiScale();
  applyUiScale();
  clampOpenPopupsToViewport();
  updateUiScaleReadout();
  if (refreshHud) invalidateHud();
}

function hexColor(hex, alpha = 1) {
  const value = hex.replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16) / 255;
  const g = Number.parseInt(value.slice(2, 4), 16) / 255;
  const b = Number.parseInt(value.slice(4, 6), 16) / 255;
  return new Color(r, g, b, alpha);
}

function createSlots(count) {
  return Array.from({ length: count }, () => ({ item: "", amount: 0 }));
}

function addItemToSlots(slots, item, amount, maxStack = 99) {
  let remaining = amount;
  for (const slot of slots) {
    if (slot.item === item && slot.amount < maxStack) {
      const moved = Math.min(remaining, maxStack - slot.amount);
      slot.amount += moved;
      remaining -= moved;
      if (remaining <= 0) return 0;
    }
  }
  for (const slot of slots) {
    if (!slot.item || slot.amount <= 0) {
      const moved = Math.min(remaining, maxStack);
      slot.item = item;
      slot.amount = moved;
      remaining -= moved;
      if (remaining <= 0) return 0;
    }
  }
  return remaining;
}

function removeItemFromSlots(slots, item, amount) {
  let remaining = amount;
  for (const slot of slots) {
    if (slot.item !== item) continue;
    const moved = Math.min(remaining, slot.amount);
    slot.amount -= moved;
    remaining -= moved;
    if (slot.amount <= 0) {
      slot.item = "";
      slot.amount = 0;
    }
    if (remaining <= 0) return true;
  }
  return false;
}

function countItemInSlots(slots, item) {
  return slots.reduce((sum, slot) => sum + (slot.item === item ? slot.amount : 0), 0);
}

function slotsHaveSpace(slots, item, maxStack = 99) {
  return slots.some((slot) => !slot.item || slot.amount <= 0 || (slot.item === item && slot.amount < maxStack));
}

function inventoryItemLabel(item) {
  return itemMeta[item]?.label ?? item;
}

function inventoryItemFrame(item) {
  return itemMeta[item]?.frame ?? FRAME.inventoryItems.scrap;
}

function inventoryItemTooltip(item) {
  return itemMeta[item]?.tooltip ?? `${inventoryItemLabel(item)} - inventory item.`;
}

function inventoryItemStyle(item, size = 24) {
  const meta = SHEET_META.inventoryItems;
  const tileSize = Array.isArray(meta.tile) ? meta.tile[0] : meta.tile;
  const frame = inventoryItemFrame(item);
  const scale = size / tileSize;
  return `--item-scale:${scale}; background-position:-${frame * tileSize}px 0; background-size:${meta.columns * tileSize}px ${tileSize}px`;
}

function inventoryIconMarkup(item, size = 24) {
  if (!item) return `<span class="slot-icon-wrap empty-icon" style="width:${size}px;height:${size}px"></span>`;
  return `<span class="slot-icon-wrap" style="width:${size}px;height:${size}px"><span class="slot-icon" style="${inventoryItemStyle(item, size)}"></span></span>`;
}

function createStorageCrates() {
  return [
    { name: "Workshop Storage", slots: createSlots(24) },
  ];
}

function createCrewStatus() {
  return crewRoles.map((role) => {
    const inventory = createSlots(12);
    addItemToSlots(inventory, "scrap", role.key === "engineer" ? 6 : 5);
    addItemToSlots(inventory, "patch_kit", 1);
    return {
      key: role.key,
      hp: role.maxHp ?? 100,
      maxHp: role.maxHp ?? 100,
      stress: 0,
      fatigue: 0,
      inventory,
    };
  });
}

function buildShipMap() {
  const map = Array.from({ length: GRID_H }, () => Array.from({ length: GRID_W }, () => " "));
  const setWall = (x, y) => {
    if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H) map[y][x] = "#";
  };
  const setFloor = (x, y) => {
    if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H) map[y][x] = ".";
  };
  const fillRoom = (room) => {
    for (let y = room.y; y < room.y + room.h; y += 1) {
      for (let x = room.x; x < room.x + room.w; x += 1) setFloor(x, y);
    }
  };
  const setWallRun = (from, to, doors = []) => {
    const xStep = Math.sign(to.x - from.x);
    const yStep = Math.sign(to.y - from.y);
    const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
    for (let i = 0; i <= steps; i += 1) {
      const x = from.x + xStep * i;
      const y = from.y + yStep * i;
      if (doors.some((door) => door.x === x && door.y === y)) setFloor(x, y);
      else setWall(x, y);
    }
  };

  for (const room of rooms) fillRoom(room);

  setWallRun({ x: 10, y: 3 }, { x: 13, y: 3 }, [{ x: 11, y: 3 }, { x: 12, y: 3 }]);
  setWallRun({ x: 9, y: 4 }, { x: 9, y: 7 }, [{ x: 9, y: 5 }]);
  setWallRun({ x: 14, y: 3 }, { x: 14, y: 6 }, [{ x: 14, y: 5 }]);
  setWallRun({ x: 9, y: 10 }, { x: 9, y: 13 }, [{ x: 9, y: 10 }]);
  setWallRun({ x: 14, y: 8 }, { x: 14, y: 12 }, [{ x: 14, y: 9 }]);
  setWallRun({ x: 10, y: 11 }, { x: 13, y: 11 }, [{ x: 11, y: 11 }, { x: 12, y: 11 }]);

  const floorCells = [];
  for (let y = 0; y < GRID_H; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      if (map[y][x] === ".") floorCells.push({ x, y });
    }
  }
  for (const cell of floorCells) {
    for (const dir of [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }]) {
      const x = cell.x + dir.x;
      const y = cell.y + dir.y;
      if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H && map[y][x] === " ") setWall(x, y);
    }
  }

  return map;
}

function buildWalkableCells() {
  const result = [];
  for (let y = 0; y < GRID_H; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      if (SHIP_MAP[y][x] === ".") result.push({ x, y, room: getRoomAtCell(x, y) });
    }
  }
  return result;
}

function buildStarfield(count) {
  let seed = 1931;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  return Array.from({ length: count }, () => ({
    x: rand() * 38 - 7,
    y: rand() * 23 - 4,
    size: 0.012 + rand() * 0.035,
    alpha: 0.18 + rand() * 0.48,
    twinkle: 0.7 + rand() * 1.9,
  }));
}

function cellCenter(x, y) {
  return vec2(x + 0.5, y + 0.5);
}

function currentPlayerCell() {
  return { x: Math.floor(state.player.x), y: Math.floor(state.player.y) };
}

function renderPos(pos) {
  return vec2(pos.x, GRID_H - pos.y);
}

function renderPoint(x, y) {
  return vec2(x, GRID_H - y);
}

function renderCellCenter(x, y) {
  return renderPos(cellCenter(x, y));
}

function getRoomAtCell(x, y) {
  for (const room of rooms) {
    if (x >= room.x && x < room.x + room.w && y >= room.y && y < room.y + room.h) return room.name;
  }
  return "";
}

function normalizeRoomName(roomName) {
  if (roomName === "Pilot") return "Bridge";
  if (roomName === "Corridor") return "Main Corridor";
  if (roomName === "Tech") return "Engineering";
  return roomName;
}

function isFloorCell(x, y) {
  return SHIP_MAP[y]?.[x] === ".";
}

function isWalkableCell(x, y) {
  return isFloorCell(x, y) && !isClosedBulkheadCell(x, y);
}

function isWalkableForPlayer(pos) {
  const x = Math.floor(pos.x);
  const y = Math.floor(pos.y);
  if (!isFloorCell(x, y)) return false;
  const current = currentPlayerCell();
  if (x === current.x && y === current.y) return true;
  return !isClosedBulkheadCell(x, y);
}

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

const FACTION_ENCOUNTER_NODES = [
  {
    type: "accord_inspection",
    label: "Accord Inspection",
    detail: "An Accord patrol challenges the old Lane Warrant.",
    risk: "medium",
    reward: "shield/data",
    hiddenDanger: "Cargo seizure",
  },
  {
    type: "alternative_contact",
    label: "Alternative Contact",
    detail: "A free-lane cell offers help, but distrusts Accord authority.",
    risk: "medium",
    reward: "parts/data",
    hiddenDanger: "Accord patrol",
  },
  {
    type: "pirate_toll",
    label: "Pirate Toll",
    detail: "Pirates lock the route and demand payment for safe passage.",
    risk: "high",
    reward: "black market",
    hiddenDanger: "Ambush",
  },
];

function createGalaxyMap() {
  const factionEncounter = FACTION_ENCOUNTER_NODES[Math.floor(Math.random() * FACTION_ENCOUNTER_NODES.length)];
  const warZoneEnemyTypes = ["accord_patrol_cutter", "alternative_gunboat", "breach_cutter"];
  const warZoneEnemyType = warZoneEnemyTypes[Math.floor(Math.random() * warZoneEnemyTypes.length)];
  const nodes = [
    { id: "start", depth: 0, type: "start", label: "Start", detail: "Current drift lane", risk: "safe", reward: "route", status: "visited", x: 10, y: 50 },
    { id: "d1_wreck", depth: 1, type: "wreck", label: "Old Wreck", detail: "Known hull markings. Scrap with fire or breach risk.", risk: "low", reward: "scrap", hiddenDanger: "Dormant hulk", status: "available", x: 28, y: 20 },
    { id: "d1_distress", depth: 1, type: "distress", label: "Distress Signal", detail: "An old call sign repeats through static.", risk: "medium", reward: "parts", hiddenDanger: "Alternative ambush", status: "available", x: 28, y: 50 },
    { id: "d1_raider", depth: 1, type: "raider", enemyType: "pirate_scout", label: "Pirate Scout", detail: "Short combat contact. Clean salvage if you win.", risk: "medium", reward: "scrap", hiddenDanger: "Ambush", status: "available", x: 28, y: 80 },
    { id: "d2_shop", depth: 2, type: "shop", label: "Shop & Repair", detail: "A station market that trades supplies and patches hull plating for Scrap.", risk: "safe", reward: "trade/repair", hiddenDanger: "No hidden danger", status: "locked", x: 45, y: 12 },
    { id: "d2_faction", depth: 2, ...factionEncounter, status: "locked", x: 45, y: 32 },
    { id: "d2_anomaly", depth: 2, type: "anomaly", label: "Static Anomaly", detail: "Sensor noise hides a cache and system interference.", risk: "high", reward: "parts", hiddenDanger: "System interference", status: "locked", x: 45, y: 52 },
    { id: "d2_upgrade", depth: 2, type: "upgrade", label: "Upgrade Cache", detail: "Old Accord module cache with unstable power cells.", risk: "medium", reward: "upgrade", hiddenDanger: "System surge", status: "locked", x: 45, y: 72 },
    { id: "d2_heavy", depth: 2, type: "heavy", enemyType: "breach_cutter", label: "Breach Cutter", detail: "Hard contact with hull-breach pressure before the sector lock.", risk: "high", reward: "scrap+", hiddenDanger: "Breach ambush", status: "locked", x: 45, y: 90 },
    { id: "d3_salvage_lane", depth: 3, type: "wreck", label: "Salvage Lane", detail: "Old wreckage drifts along a service lane that no public map still admits.", risk: "medium", reward: "scrap/data", hiddenDanger: "Dormant hulk", status: "locked", x: 62, y: 24 },
    { id: "d3_war_zone", depth: 3, type: "heavy", enemyType: warZoneEnemyType, label: "War Zone", detail: "Accord and Alternative signals crossfire over a collapsing lane.", risk: "high", reward: "scrap+", hiddenDanger: "Crossfire", status: "locked", x: 62, y: 50 },
    { id: "d3_dead_signal", depth: 3, type: "dead_signal", label: "Dead Signal", detail: "A familiar voice repeats from a route that should not exist anymore.", risk: "medium", reward: "parts/data", hiddenDanger: "Ambush", status: "locked", x: 62, y: 76 },
    { id: "d4_blockade_runner", depth: 4, type: "heavy", enemyType: "breach_cutter", label: "Blockade Runner", detail: "A cutter guards the last route into the blockade perimeter.", risk: "high", reward: "scrap++", hiddenDanger: "Breach ambush", status: "locked", x: 77, y: 36 },
    { id: "d4_unstable_lane", depth: 4, type: "anomaly", label: "Unstable Lane", detail: "A collapsing route bends toward the sector exit.", risk: "high", reward: "data", hiddenDanger: "System surge", status: "locked", x: 77, y: 64 },
    { id: "boss", depth: 5, type: "boss", enemyType: "blockade_frigate_boss", label: "Pirate Blockade", detail: "Sector exit. A blockade frigate holds the route.", risk: "boss", reward: "clear", hiddenDanger: "Heavy ambush", status: "locked", x: 90, y: 50 },
  ];
  const edges = [
    { from: "start", to: "d1_wreck" },
    { from: "start", to: "d1_distress" },
    { from: "start", to: "d1_raider" },
    { from: "d1_wreck", to: "d2_shop" },
    { from: "d1_wreck", to: "d2_faction" },
    { from: "d1_wreck", to: "d2_upgrade" },
    { from: "d1_distress", to: "d2_shop" },
    { from: "d1_distress", to: "d2_faction" },
    { from: "d1_distress", to: "d2_anomaly" },
    { from: "d1_distress", to: "d2_upgrade" },
    { from: "d1_distress", to: "d2_heavy" },
    { from: "d1_raider", to: "d2_anomaly" },
    { from: "d1_raider", to: "d2_upgrade" },
    { from: "d1_raider", to: "d2_heavy" },
    { from: "d2_shop", to: "d3_salvage_lane" },
    { from: "d2_shop", to: "d3_dead_signal" },
    { from: "d2_faction", to: "d3_salvage_lane" },
    { from: "d2_faction", to: "d3_war_zone" },
    { from: "d2_faction", to: "d3_dead_signal" },
    { from: "d2_anomaly", to: "d3_dead_signal" },
    { from: "d2_anomaly", to: "d3_war_zone" },
    { from: "d2_upgrade", to: "d3_salvage_lane" },
    { from: "d2_upgrade", to: "d3_dead_signal" },
    { from: "d2_heavy", to: "d3_war_zone" },
    { from: "d2_heavy", to: "d3_dead_signal" },
    { from: "d3_salvage_lane", to: "d4_unstable_lane" },
    { from: "d3_salvage_lane", to: "d4_blockade_runner" },
    { from: "d3_dead_signal", to: "d4_unstable_lane" },
    { from: "d3_dead_signal", to: "d4_blockade_runner" },
    { from: "d3_war_zone", to: "d4_blockade_runner" },
    { from: "d3_war_zone", to: "d4_unstable_lane" },
    { from: "d4_unstable_lane", to: "boss" },
    { from: "d4_blockade_runner", to: "boss" },
  ];
  return { depth: 0, current: "start", nodes, edges, lastChoice: "", sector: "Outer Accord Lane", maxDepth: 5 };
}

const GALAXY_EVENT_NODE_TYPES = new Set(["wreck", "distress", "dead_signal", "accord_inspection", "alternative_contact", "pirate_toll", "anomaly"]);
const GALAXY_EVENT_SFX = {
  distress: "distress",
  dead_signal: "distress",
  accord_inspection: "faction",
  alternative_contact: "faction",
  pirate_toll: "shop",
  anomaly: "spark",
};
const GALAXY_EVENT_DEFS = {
  wreck: {
    title: "Old Wreck",
    body: "An old Accord wreck drifts across the lane. The hull carries markings from a patrol that was never officially recalled. The onboard assistant recognizes old maintenance codes, but oxygen and temperature fluctuate inside.",
    choices: [
      { id: "wreck-safe", label: "Safe Salvage", text: "Recover only outer containers.", hint: "+2 Scrap. 15% fire risk." },
      { id: "wreck-deep", label: "Deep Salvage", text: "Cut into the engine core.", hint: "+4 Scrap, +1 Metal. Risk: dormant Scrap Hulk, fire, or breach." },
      { id: "wreck-codes", label: "Recover Old Codes", text: "Read the Accord database.", hint: "+1 Parts, +1 Research Data. 20% system interference risk." },
    ],
  },
  distress: {
    title: "Distress Signal",
    body: "An old distress signal repeats a name from the ship history. The voice sounds human, but the timestamp does not fit. It could be a rescue, a wreck, a debt, or pirate bait.",
    choices: [
      { id: "distress-answer", label: "Answer Call", text: "Dock and render aid.", hint: "+1 Med-Gel, +1 Parts. 35% breach risk." },
      { id: "distress-scan", label: "Scan First", text: "Hold distance and verify the signal.", hint: "+1 Parts, +1 Research Data. Ambush risk: pirate bait or Alternative gunboat." },
      { id: "distress-strip", label: "Strip Beacon", text: "Take the beacon apart and leave.", hint: "+2 Scrap. 35% bridge fire risk." },
    ],
  },
  dead_signal: {
    title: "Dead Signal",
    body: "A voice calls the ship by an old patrol name. It repeats the same set of coordinates, then asks for the maintenance reply. The ship remembers the voice, but not who is transmitting it.",
    choices: [
      { id: "dead-signal-listen", label: "Listen from Range", text: "Record the transmission without approaching.", hint: "+1 Research Data. No ambush risk." },
      { id: "dead-signal-follow", label: "Follow the Voice", text: "Approach the coordinates and try to recover the relay.", hint: "+2 Parts, +1 Research Data on success. 25% chance of pirate combat instead." },
      { id: "dead-signal-reply", label: "Reply with the Old Code", text: "Transmit the maintenance code recovered at Old Wreck.", hint: "+1 Patch Kit, +1 Research Data. No ambush risk.", requiresMaintenanceCode: true },
    ],
  },
  accord_inspection: {
    title: "Accord Inspection",
    body: "An Accord patrol challenges the old Lane Warrant. Their scanners read the ship as legitimate, obsolete, and inconvenient. They can help keep the lane open, but the cargo manifest is not optional.",
    choices: [
      { id: "accord-warrant", label: "Show Warrant", text: "Let them verify the old authority.", hint: "+12 Shield, +1 Parts, +1 Research Data. 20% cargo seizure risk." },
      { id: "accord-repairs", label: "Request Repairs", text: "Ask for an official lane-service patch.", hint: "Costs 2 Scrap for +10 Hull. If short, only +4 Shield.", costItem: "scrap", costAmount: 2, shortAllowed: true },
      { id: "accord-refuse", label: "Refuse Search", text: "Seal the hatches and push through.", hint: "Starts Accord patrol combat." },
    ],
  },
  alternative_contact: {
    title: "Alternative Contact",
    body: "A free-lane cell contacts the ship from a dirty relay. They need the old Lane Warrant for a route only the onboard assistant still remembers, but they do not trust Accord authority.",
    choices: [
      { id: "alternative-smuggle", label: "Smuggle Packet", text: "Carry their coded packet past old sensors.", hint: "+2 Parts, +1 Metal, +1 Research Data. 35% Accord patrol risk." },
      { id: "alternative-sabotage", label: "Run Sabotage", text: "Blind an Accord listening buoy.", hint: "+1 Research Data, +1 Parts. Risk: system damage or Engineering fire." },
      { id: "alternative-decline", label: "Keep Distance", text: "Take only a route note and leave.", hint: "+1 Parts, +1 Research Data. Low risk." },
    ],
  },
  pirate_toll: {
    title: "Pirate Toll",
    body: "Pirates lock the route with cheap signal mines and demand payment for safe passage. Their quartermaster offers black-market scraps while the guns stay hot.",
    choices: [
      { id: "pirate-pay", label: "Pay Toll", text: "Buy a quiet route through the mines.", hint: "Costs 3 Scrap for +1 Metal. If short, pirate scout combat starts.", costItem: "scrap", costAmount: 3, shortAllowed: true },
      { id: "pirate-market", label: "Black Market", text: "Trade for a risky sealed cache.", hint: "Costs 2 Scrap for +1 Metal, +1 Research Data. 30% ambush risk.", costItem: "scrap", costAmount: 2, shortAllowed: true },
      { id: "pirate-fight", label: "Break Toll", text: "Refuse payment and open fire.", hint: "Starts pirate scout combat." },
    ],
  },
  anomaly: {
    title: "Static Anomaly",
    body: "The lane bends through static light. The onboard assistant recognizes old route data, but every signal comes back twice. A cache signature flickers inside the interference.",
    choices: [
      { id: "anomaly-edge", label: "Skirt Edge", text: "Keep the ship on the outer signal line.", hint: "+1 Parts, +1 Research Data. 15% system interference risk." },
      { id: "anomaly-cache", label: "Probe Cache", text: "Push sensors into the cache signature.", hint: "+3 Parts, +1 Research Data. 45% system interference risk." },
      { id: "anomaly-ride", label: "Ride Signal", text: "Follow the doubled route through the noise.", hint: "+1 Metal, +1 Parts, +1 Research Data. 30% breach risk, 20% engineering fire risk." },
    ],
  },
};

function unlockGalaxyDepth(depth) {
  const galaxy = state.galaxy;
  for (const node of galaxy.nodes) {
    if (node.status !== "visited") node.status = node.depth === depth && isGalaxyNodeReachable(galaxy.current, node.id) ? "available" : "locked";
  }
}

function isGalaxyNodeReachable(fromId, toId) {
  return Boolean(state.galaxy?.edges?.some((edge) => edge.from === fromId && edge.to === toId));
}

function applyGalaxyNode(node) {
  state.galaxy.lastChoice = node.label;
  log(`Jumped to ${node.label}.`);
  sfx("galaxyJumpArrive");
  if (node.type === "shop") {
    openGalaxyShop(node);
  } else if (GALAXY_EVENT_NODE_TYPES.has(node.type)) {
    openGalaxyEvent(node);
  } else if (node.type === "upgrade") {
    sfx("upgrade");
    const metal = lootAmount(3, "metal");
    const parts = lootAmount(1, "parts");
    grantGalaxyItems({ metal, parts, researchData: 2 }, { loot: false });
    log("An Accord cache answered on a dead service band.");
    if (Math.random() < 0.25) {
      damageRandomSystem(8);
      sfx("spark");
      log("Unstable cache cells surged through a ship system.");
    }
  } else if (node.type === "raider") {
    startCombat(node.enemyType ?? "pirate_scout");
  } else if (node.type === "heavy" || node.type === "boss") {
    if (node.type === "boss") sfx("bossReveal");
    startCombat(node.enemyType ?? (node.type === "boss" ? "blockade_frigate_boss" : "breach_cutter"));
  }
}

function selectGalaxyNode(id) {
  if (state.enemy) {
    log("Cannot jump during combat.");
    return false;
  }
  if (state.galaxyShop?.open) {
    log("Close the station market before jumping.");
    sfx("inventoryInvalid");
    return false;
  }
  const galaxy = state.galaxy;
  const node = galaxy.nodes.find((entry) => entry.id === id);
  if (!node) return false;
  if (state.galaxyEvent?.available && state.galaxyEvent.nodeId === galaxy.current && node.id !== galaxy.current) {
    log("Resolve the lane event before jumping.");
    sfx("inventoryInvalid");
    setRouteBlockedFlash();
    invalidateHud();
    updateHud();
    return false;
  }
  const debugFlyEverywhere = galaxyDebugFlyEverywhereActive();
  const selectableByDebug = debugFlyEverywhere && node.status !== "visited";
  if (node.status !== "available" && !selectableByDebug) return false;
  if (!debugFlyEverywhere && !isGalaxyNodeReachable(galaxy.current, node.id)) {
    sfx("inventoryInvalid");
    log("Route is not connected.");
    return false;
  }
  if (currentShipDrill()) leaveShipDrill();
  resetUpgradeCharges();
  if (state.galaxyShop?.available && state.galaxyShop.nodeId !== node.id) {
    state.galaxyShop = null;
    markPopupClosed("galaxy_shop");
  }
  if (state.galaxyEvent?.available && state.galaxyEvent.nodeId !== node.id) {
    state.galaxyEvent = null;
    markPopupClosed("galaxy_event");
  }
  node.status = "visited";
  galaxy.current = node.id;
  galaxy.depth = node.depth;
  state.galaxyOpen = false;
  state.galaxyDestinationId = "";
  markPopupClosed("galaxy");
  sfx("galaxyJumpStart");
  applyGalaxyNode(node);
  unlockGalaxyDepth(Math.min(node.depth + 1, galaxy.maxDepth ?? 2));
  return true;
}

function galaxyDebugFlyEverywhereActive() {
  return Boolean(state.galaxyDebugFlyEverywhere);
}

function galaxyDestination(id) {
  const node = state.galaxy.nodes.find((entry) => entry.id === id);
  if (!node) return null;
  const reachable = node.status === "available" && isGalaxyNodeReachable(state.galaxy.current, node.id);
  const debugReachable = galaxyDebugFlyEverywhereActive() && node.status !== "visited";
  return reachable || debugReachable ? node : null;
}

function setGalaxyDestination(id = "") {
  if (!state.galaxyOpen || state.paused || state.enemy || (id && !galaxyDestination(id))) return;
  state.galaxyDestinationId = id;
  invalidateHud();
  updateHud();
}

function openGalaxyEvent(node) {
  const def = GALAXY_EVENT_DEFS[node.type];
  if (!def) return false;
  const sfxKey = GALAXY_EVENT_SFX[node.type];
  if (sfxKey) sfx(sfxKey);
  state.galaxyEvent = {
    available: true,
    open: true,
    type: node.type,
    nodeId: node.id,
    title: def.title || node.label,
    body: def.body,
    choices: def.choices.filter((choice) => !choice.requiresMaintenanceCode || state.recoveredMaintenanceCode).map((choice) => ({
      id: choice.id,
      label: choice.label,
      text: choice.text,
      hint: choice.hint,
      requirements: choice.requirements ? choice.requirements.map((requirement) => ({ ...requirement })) : undefined,
      costItem: choice.costItem,
      costAmount: choice.costAmount,
      shortAllowed: choice.shortAllowed,
    })),
  };
  markPopupOpened("galaxy_event");
  log(`${node.label}: choose an approach.`);
  return true;
}

function closeGalaxyEvent() {
  if (!state.galaxyEvent?.open) return false;
  state.galaxyEvent.open = false;
  markPopupClosed("galaxy_event");
  sfx("inventoryClose");
  log("Lane event minimized.");
  invalidateHud();
  updateHud();
  return true;
}

function reopenGalaxyEvent() {
  const event = state.galaxyEvent;
  if (!event?.available || state.galaxy?.current !== event.nodeId) {
    sfx("inventoryInvalid");
    log("No lane event at this route.");
    return false;
  }
  if (state.enemy) {
    sfx("inventoryInvalid");
    log("Lane event unavailable during combat.");
    return false;
  }
  event.open = true;
  markPopupOpened("galaxy_event");
  sfx("map");
  log("Lane event reopened.");
  invalidateHud();
  updateHud();
  return true;
}

function resolveGalaxyEventChoice(choiceId) {
  const event = state.galaxyEvent;
  if (!event) return false;
  const choice = event.choices.find((entry) => entry.id === choiceId);
  if (!choice) {
    sfx("inventoryInvalid");
    return false;
  }
  state.galaxyEvent = null;
  markPopupClosed("galaxy_event");
  executeGalaxyEventChoice(event, choice.id);
  invalidateHud();
  updateHud();
  return true;
}

function formatGalaxyReward(parts) {
  return parts.map(([amount, label]) => `+${amount} ${label}`).join(" ");
}

function grantGalaxyItems({ scrap = 0, metal = 0, parts = 0, medGel = 0, patchKits = 0, researchData = 0, research_data = 0 } = {}, { loot = true } = {}) {
  const rewards = [];
  const grant = (item, baseAmount, label, target = "storage") => {
    if (baseAmount <= 0) return;
    const amount = loot ? lootAmount(baseAmount, item) : baseAmount;
    if (amount <= 0) return;
    addInventoryItem(item, amount, target);
    rewards.push([amount, label]);
  };
  grant("scrap", scrap, "Scrap");
  grant("metal", metal, "Metal");
  grant("parts", parts, "Parts");
  grant("med_gel", medGel, "Med-Gel", "character");
  grant("patch_kit", patchKits, "Patch Kit");
  grant("research_data", researchData + research_data, "Accord Research Data");
  if (rewards.length) showReward(formatGalaxyReward(rewards), state.player);
  return rewards;
}

function restoreGalaxyHull(amount, source = "Hull patched") {
  const before = state.hull;
  state.hull = clamp(state.hull + amount, 0, 100);
  const restored = Math.ceil(state.hull - before);
  showReward(restored > 0 ? `+${restored} Hull` : "Hull Stable", state.player);
  sfx("repair");
  log(`${source}.`);
}

function restoreGalaxyShield(amount) {
  const before = state.shield;
  state.shield = clamp(state.shield + amount, 0, SHIELD_MAX);
  const restored = Math.ceil(state.shield - before);
  showReward(restored > 0 ? `+${restored} Shield` : "Shield Stable", state.player);
}

function createGalaxyShopStock(existing = {}) {
  return Object.fromEntries(Object.entries(SHOP_STOCK_DEFAULTS).map(([item, amount]) => [item, Math.max(0, existing[item] ?? amount)]));
}

function openGalaxyShop(node) {
  sfx("shop");
  state.galaxyShop = {
    available: true,
    open: true,
    nodeId: node.id,
    stock: createGalaxyShopStock(state.galaxyShop?.nodeId === node.id ? state.galaxyShop.stock : {}),
    tab: state.galaxyShop?.tab === "sell" ? "sell" : "buy",
  };
  markPopupOpened("galaxy_shop");
  log(`${node.label}: station market open.`);
  return true;
}

function closeGalaxyShop() {
  if (!state.galaxyShop?.open) return false;
  state.galaxyShop.open = false;
  markPopupClosed("galaxy_shop");
  sfx("inventoryClose");
  log("Station market closed.");
  invalidateHud();
  updateHud();
  return true;
}

function reopenGalaxyShop() {
  const shop = state.galaxyShop;
  if (!shop?.available || state.galaxy?.current !== shop.nodeId) {
    sfx("inventoryInvalid");
    log("No station market in range.");
    return false;
  }
  if (state.enemy) {
    sfx("inventoryInvalid");
    log("Station market closed during combat.");
    return false;
  }
  shop.open = true;
  shop.tab = shop.tab === "sell" ? "sell" : "buy";
  markPopupOpened("galaxy_shop");
  sfx("shop");
  log("Station market reopened.");
  invalidateHud();
  updateHud();
  return true;
}

function buyGalaxyShopItem(item) {
  const entry = SHOP_ITEM_BY_ID[item];
  const shop = state.galaxyShop;
  if (!entry || !shop?.open) return false;
  const stock = shop.stock?.[item] ?? 0;
  if (stock <= 0) {
    sfx("inventoryInvalid");
    log(`${inventoryItemLabel(item)} is out of stock.`);
    return false;
  }
  if (!spendItem("scrap", entry.buy)) {
    sfx("inventoryInvalid");
    log(`Not enough Scrap to buy ${inventoryItemLabel(item)}.`);
    return false;
  }
  shop.stock[item] = stock - 1;
  addInventoryItem(item, 1, item === "med_gel" ? "character" : "storage");
  sfx("itemPickup");
  log(`${inventoryItemLabel(item)} bought for ${entry.buy} Scrap.`);
  return true;
}

function sellGalaxyShopItem(item) {
  const entry = SHOP_ITEM_BY_ID[item];
  const shop = state.galaxyShop;
  if (!entry || !shop?.open) return false;
  if (!spendItem(item, 1)) {
    sfx("inventoryInvalid");
    log(`No ${inventoryItemLabel(item)} to sell.`);
    return false;
  }
  shop.stock[item] = (shop.stock?.[item] ?? 0) + 1;
  addInventoryItem("scrap", entry.sell, "character");
  sfx("shipStorage");
  log(`${inventoryItemLabel(item)} sold for ${entry.sell} Scrap.`);
  return true;
}

function repairAtGalaxyShop() {
  const shop = state.galaxyShop;
  if (!shop?.available || state.galaxy?.current !== shop.nodeId) return false;
  if (state.hull >= 100) {
    log("Hull already stable.");
    sfx("inventoryInvalid");
    return false;
  }
  if (!spendItem("scrap", 3)) {
    log("Not enough Scrap for hull repair.");
    sfx("inventoryInvalid");
    return false;
  }
  restoreGalaxyHull(15, "Station repair crew patched the hull for 3 Scrap");
  invalidateHud();
  updateHud();
  return true;
}

function nearbyHiddenDangerHint() {
  const node = state.galaxy?.nodes?.find((entry) => entry.status === "available" && entry.hiddenDanger && entry.hiddenDanger !== "No hidden danger");
  return node ? `${node.label}: ${node.hiddenDanger}.` : "No reliable nearby danger rumor.";
}

function logGalaxyUpgradeInsight() {
  if (upgradeUnlocked("familiarRoute")) log("Familiar Route narrows the signal echo.");
  if (upgradeUnlocked("salvageEye")) log("Salvage Eye marks the richer cache fragments.");
}

function maybeDamageRandomSystem(chance, amount, successLog = "") {
  if (Math.random() >= chance) return false;
  damageRandomSystem(amount);
  sfx("spark");
  if (successLog) log(successLog);
  return true;
}

function maybeSpawnGalaxyFire(chance, roomName, successLog = "") {
  if (Math.random() >= chance) return false;
  const fire = spawnFire(roomName);
  if (fire && successLog) log(successLog);
  return Boolean(fire);
}

function maybeSpawnGalaxyBreach(chance, roomName = "", successLog = "") {
  if (Math.random() >= chance || state.breach) return false;
  const breached = spawnBreach(roomName);
  if (breached && successLog) log(successLog);
  return Boolean(breached);
}

function executeGalaxyEventChoice(event, choiceId) {
  switch (choiceId) {
    case "wreck-safe":
      grantGalaxyItems({ scrap: 2 });
      log("Outer containers recovered.");
      maybeSpawnGalaxyFire(0.15, "Workshop", "A salvage spark ignited loose residue.");
      break;
    case "wreck-deep": {
      const hulkRoll = Math.random();
      if (hulkRoll < 0.25) {
        log("Dormant salvage routines woke inside the wreck.");
        log("Scrap hulk contact. Heavy salvage if disabled.");
        startCombat("scrap_hulk");
        break;
      }
      grantGalaxyItems({ scrap: 4, metal: 1 });
      log("Engine-core salvage cut loose.");
      maybeSpawnGalaxyFire(0.4, "Engineering", "The wreck core flashed hot during salvage.");
      maybeSpawnGalaxyBreach(0.25, "Engineering", "A pressure seam tore open during deep salvage.");
      break;
    }
    case "wreck-codes":
      grantGalaxyItems({ parts: 1, researchData: 1 });
      log("Old Accord maintenance codes recovered.");
      if (event.nodeId === "d1_wreck") {
        state.recoveredMaintenanceCode = true;
        log("Onboard assistant: maintenance reply code archived.");
      }
      if (upgradeUnlocked("familiarRoute")) {
        grantGalaxyItems({ parts: 1 });
        log("Familiar Route matched the dead patrol codes.");
      }
      maybeDamageRandomSystem(0.2, 8, "Corrupt wreck data hit a ship system.");
      break;
    case "distress-answer":
      grantGalaxyItems({ medGel: 1, parts: 1 });
      log("The call was answered. Survivable supplies came aboard.");
      maybeSpawnGalaxyBreach(0.35, "", "Docking stress opened a hull seam.");
      break;
    case "distress-scan": {
      const roll = Math.random();
      if (roll < 0.25) {
        grantGalaxyItems({ parts: 1, researchData: 1 });
        log("Scan resolved clean. No trap found.");
      } else if (roll < 0.5) {
        const enemy = Math.random() < 0.5 ? "alternative_gunboat" : "pirate_scout";
        log(enemy === "alternative_gunboat"
          ? "The Alternative mistook the Warrant for an Accord trap."
          : "The distress signal was pirate bait.");
        if (enemy === "alternative_gunboat") log("Alternative gunboat burns out of the static.");
        startCombat(enemy);
      } else {
        grantGalaxyItems({ parts: 1, researchData: 1 });
        log("The signal decayed into old static.");
      }
      break;
    }
    case "distress-strip":
      grantGalaxyItems({ scrap: 2 });
      log("Beacon stripped. No reply was sent.");
      maybeSpawnGalaxyFire(0.35, "Bridge", "Beacon feedback started a bridge fire.");
      break;
    case "dead-signal-listen":
      grantGalaxyItems({ researchData: 1 });
      log("Recovered a fragment of the old patrol signal.");
      break;
    case "dead-signal-follow":
      if (Math.random() < 0.25) {
        log("A pirate scout was rebroadcasting the old patrol call.");
        startCombat("pirate_scout");
      } else {
        grantGalaxyItems({ parts: 2, researchData: 1 });
        log("Recovered the relay before it fell silent.");
      }
      break;
    case "dead-signal-reply":
      grantGalaxyItems({ patchKits: 1, researchData: 1 });
      log("The old code verified a recorded maintenance call. Service cache recovered.");
      break;
    case "accord-warrant": {
      const roll = Math.random();
      restoreGalaxyShield(12);
      grantGalaxyItems({ parts: 1, researchData: 1 });
      log("Lane Warrant accepted by the Accord inspection.");
      if (roll < 0.2) {
        if (spendItem("scrap", 1)) log("Cargo seizure cost 1 Scrap.");
        else log("Inspection pressure found nothing worth taking.");
      }
      break;
    }
    case "accord-repairs":
      if (spendItem("scrap", 2)) {
        restoreGalaxyHull(10, "Accord lane-service patch applied");
        log("The patrol logged the repair as warrant maintenance.");
      } else {
        restoreGalaxyShield(4);
        log("Accord repair crew refused unpaid hull work.");
      }
      break;
    case "accord-refuse":
      log("Accord search refused.");
      startCombat("accord_patrol_cutter");
      break;
    case "alternative-smuggle":
      if (Math.random() < 0.35) {
        log("Accord sensors caught the smuggled packet.");
        startCombat("accord_patrol_cutter");
        break;
      }
      grantGalaxyItems({ parts: 2, metal: 1, researchData: 1 });
      log("Alternative packet delivered through the free lane.");
      break;
    case "alternative-sabotage":
      grantGalaxyItems({ parts: 1, researchData: 1 });
      log("Alternative sabotage route accepted.");
      maybeDamageRandomSystem(0.3, 8, "Sabotage feedback burned through a ship relay.");
      maybeSpawnGalaxyFire(0.2, "Engineering", "Improvised sabotage lit an Engineering panel.");
      break;
    case "alternative-decline":
      grantGalaxyItems({ parts: 1, researchData: 1 }, { loot: false });
      log("Distance kept. The Alternative sent a spare route note.");
      break;
    case "pirate-pay":
      if (spendItem("scrap", 3)) {
        grantGalaxyItems({ metal: 1 }, { loot: false });
        log("Pirate toll paid. The mines blinked cold.");
      } else {
        log("The pirates rejected an empty toll.");
        startCombat("pirate_scout");
      }
      break;
    case "pirate-market":
      if (!spendItem("scrap", 2)) {
        log("The pirates rejected empty hands.");
        startCombat("pirate_scout");
        break;
      }
      grantGalaxyItems({ metal: 1, researchData: 1 }, { loot: false });
      log("Black-market cache transferred under hot guns.");
      if (Math.random() < 0.3) {
        log("The cache beacon was pirate bait.");
        startCombat("pirate_scout");
      }
      break;
    case "pirate-fight":
      log("Pirate toll refused.");
      startCombat("pirate_scout");
      break;
    case "anomaly-edge":
      grantGalaxyItems({ parts: 1, researchData: 1 });
      log("The ship skirted the anomaly edge.");
      logGalaxyUpgradeInsight();
      maybeDamageRandomSystem(0.15, 6, "Static scratched a ship system.");
      break;
    case "anomaly-cache":
      grantGalaxyItems({ parts: 3, researchData: 1 });
      log("Cache fragments recovered from the static.");
      logGalaxyUpgradeInsight();
      maybeDamageRandomSystem(0.45, 12, "Anomaly feedback damaged a system.");
      break;
    case "anomaly-ride":
      grantGalaxyItems({ metal: 1, parts: 1, researchData: 1 });
      log("The ship rode the doubled signal.");
      logGalaxyUpgradeInsight();
      maybeSpawnGalaxyBreach(0.3, "", "The signal fold pulled a hull seam open.");
      maybeSpawnGalaxyFire(0.2, "Engineering", "Static discharge ignited Engineering.");
      break;
    default:
      log(`${event.title}: no valid choice.`);
      sfx("inventoryInvalid");
      break;
  }
}

function chooseWalkableCell(filter = () => true) {
  const options = WALKABLE_CELLS.filter((cell) => filter(cell));
  return options[Math.floor(Math.random() * options.length)] ?? WALKABLE_CELLS[0];
}

function cellKey(x, y) {
  return `${x},${y}`;
}

function findPath(start, goal, canEnter = isWalkableCell) {
  if (!canEnter(goal.x, goal.y)) return [];
  const queue = [start];
  const cameFrom = new Map([[cellKey(start.x, start.y), null]]);
  const dirs = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];
  while (queue.length) {
    const cell = queue.shift();
    if (cell.x === goal.x && cell.y === goal.y) break;
    for (const dir of dirs) {
      const next = { x: cell.x + dir.x, y: cell.y + dir.y };
      const key = cellKey(next.x, next.y);
      if (cameFrom.has(key) || !canEnter(next.x, next.y)) continue;
      cameFrom.set(key, cell);
      queue.push(next);
    }
  }
  const goalKey = cellKey(goal.x, goal.y);
  if (!cameFrom.has(goalKey)) return [];
  const path = [];
  let current = goal;
  while (current && !(current.x === start.x && current.y === start.y)) {
    path.push(current);
    current = cameFrom.get(cellKey(current.x, current.y));
  }
  return path.reverse();
}

function screenToLogic(clientX, clientY) {
  const worldX = cameraWorldPos.x + (clientX - window.innerWidth / 2) / cameraWorldScale;
  const worldY = cameraWorldPos.y - (clientY - window.innerHeight / 2) / cameraWorldScale;
  return vec2(worldX, GRID_H - worldY);
}

function bulkheadAtCell(x, y) {
  return bulkheads.find((bulkhead) => bulkhead.cells.some((cell) => cell.x === x && cell.y === y));
}

function systemAtCell(x, y) {
  return systems.find((system) => Math.abs(system.x - x) <= 0 && Math.abs(system.y - y) <= 0);
}

function storageCrateAtCell(x, y) {
  return storageCrateDefs.findIndex((crate) => crate.x === x && crate.y === y);
}

function clearMoveRoute() {
  state.path = [];
  state.moveTarget = null;
  state.pendingAction = "";
  state.routeFeedback = null;
}

function setPathToCell(goal, pendingAction = "") {
  const start = currentPlayerCell();
  const path = findPath(start, goal);
  if (!path.length && !(start.x === goal.x && start.y === goal.y)) {
    clearMoveRoute();
    // Trace the route with doors ignored to identify the first barrier toward this goal.
    const blockedBulkhead = findPath(start, goal, isFloorCell)
      .map((cell) => bulkheadAtCell(cell.x, cell.y))
      .find((bulkhead) => bulkhead && bulkheadIsClosed(bulkhead));
    if (blockedBulkhead) {
      state.routeFeedback = { timer: ROUTE_BLOCKED_DURATION, bulkheadId: blockedBulkhead.id };
    }
    log(blockedBulkhead ? `No clear route. ${blockedBulkhead.label} is locked.` : "No clear route.");
    return false;
  }
  state.path = path.map((cell) => cellCenter(cell.x, cell.y));
  state.pendingAction = path.length ? pendingAction : "";
  state.moveTarget = path.length ? goal : null;
  state.routeFeedback = path.length ? { timer: ROUTE_LIGHT_DURATION } : null;
  return true;
}

function updateRouteAfterBulkheadLock() {
  const movedPlayer = movePlayerOutOfLockedBulkhead();
  if (state.moveTarget && (movedPlayer || state.path.some((cell) => !isWalkableForPlayer(cell)))) {
    setPathToCell(state.moveTarget, state.pendingAction);
  }
}

function movePlayerOutOfLockedBulkhead() {
  const cell = currentPlayerCell();
  const bulkhead = bulkheadAtCell(cell.x, cell.y);
  if (!bulkhead || !bulkheadIsClosed(bulkhead)) return false;

  const axis = bulkhead.vertical ? "y" : "x";
  const side = Math.sign(state.player[axis] - (cell[axis] + 0.5))
    || -Math.sign(state.playerVelocity[axis])
    || -1;
  for (const direction of [side, -side]) {
    const x = cell.x + (axis === "x" ? direction : 0);
    const y = cell.y + (axis === "y" ? direction : 0);
    if (!isWalkableCell(x, y)) continue;
    state.player = cellCenter(x, y);
    state.playerVelocity = vec2();
    return true;
  }
  return false;
}

function toggleBulkhead(bulkhead) {
  if (bulkheadIsClosed(bulkhead) || bulkheadIsClosing(bulkhead)) {
    openBulkhead(bulkhead);
    return;
  }
  startBulkheadClosing(bulkhead);
}

function handleWorldClick(event) {
  if (event.isTrusted) unlockAudio();
  if (!state || state.mode !== "playing" || state.paused) return;
  const logic = screenToLogic(event.clientX, event.clientY);
  const cell = { x: Math.floor(logic.x), y: Math.floor(logic.y) };
  const bulkhead = bulkheadAtCell(cell.x, cell.y);
  if (bulkhead && (bulkheadIsClosed(bulkhead) || bulkheadIsClosing(bulkhead))) {
    openBulkhead(bulkhead);
    return;
  }
  const fire = fireAtCell(cell.x, cell.y);
  if (fire) {
    setPathToCell({ x: fire.x, y: fire.y }, "interact");
    return;
  }
  const system = systemAtCell(cell.x, cell.y);
  if (system) {
    setPathToCell({ x: system.x, y: system.y }, "interact");
    return;
  }
  const crateIndex = storageCrateAtCell(cell.x, cell.y);
  if (crateIndex >= 0) {
    setPathToCell({ x: cell.x, y: cell.y }, "interact");
    return;
  }
  if (state.breach && state.breach.x === cell.x && state.breach.y === cell.y) {
    setPathToCell(cell, "interact");
    return;
  }
  if (isWalkableCell(cell.x, cell.y)) setPathToCell(cell, "");
}

function bulkheadIsClosed(bulkhead) {
  return Boolean(state.bulkheadClosed?.[bulkhead.id]);
}

function bulkheadCloseState(bulkhead) {
  return state.bulkheadClosing?.[bulkhead.id] ?? null;
}

function bulkheadIsClosing(bulkhead) {
  return Boolean(bulkheadCloseState(bulkhead));
}

function bulkheadCloseProgress(bulkhead) {
  if (bulkheadIsClosed(bulkhead)) return 1;
  const closing = bulkheadCloseState(bulkhead);
  return closing ? clamp(closing.timer / BULKHEAD_CLOSE_DURATION, 0, 1) : 0;
}

function startBulkheadClosing(bulkhead, silent = false) {
  state.bulkheadClosing ??= {};
  state.bulkheadClosed[bulkhead.id] = false;
  state.bulkheadClosing[bulkhead.id] = { timer: 0 };
  if (!silent) {
    sfx("bulkheadClose");
    log(`${bulkhead.label} closing.`);
  }
}

function finishBulkheadClosing(bulkhead) {
  delete state.bulkheadClosing[bulkhead.id];
  state.bulkheadClosed[bulkhead.id] = true;
  log(`${bulkhead.label} sealed.`);
}

function openBulkhead(bulkhead, silent = false) {
  state.bulkheadClosing ??= {};
  delete state.bulkheadClosing[bulkhead.id];
  state.bulkheadClosed[bulkhead.id] = false;
  if (state.routeFeedback?.bulkheadId === bulkhead.id) state.routeFeedback = null;
  if (!silent) {
    sfx("bulkheadOpen");
    log(`${bulkhead.label} opened.`);
  }
}

function updateBulkheadClosing(dt) {
  if (!state.bulkheadClosing) return;
  let closed = false;
  for (const bulkhead of bulkheads) {
    const closing = bulkheadCloseState(bulkhead);
    if (!closing) continue;
    closing.timer += dt;
    if (closing.timer >= BULKHEAD_CLOSE_DURATION) {
      finishBulkheadClosing(bulkhead);
      closed = true;
    }
  }
  if (closed) updateRouteAfterBulkheadLock();
}

function bulkheadLinksActiveBreach(bulkhead) {
  return Boolean(state.breach && bulkhead.rooms.includes(state.breach.room));
}

function isClosedBulkheadCell(x, y) {
  if (!state?.bulkheadClosed) return false;
  const bulkhead = bulkheadAtCell(x, y);
  return Boolean(bulkhead && bulkheadIsClosed(bulkhead));
}

function initialRoomStates() {
  return Object.fromEntries(rooms.map((room) => [room.name, { pressure: 100, oxygen: 100 }]));
}

function initialSystemHp() {
  return Object.fromEntries(systems.map((system) => [system.key, 100]));
}

function getRoomState(roomName) {
  return state.roomStates?.[roomName] ?? { pressure: 100, oxygen: 100 };
}

function setRoomState(roomName, patch) {
  if (!state.roomStates?.[roomName]) return;
  const current = state.roomStates[roomName];
  state.roomStates[roomName] = {
    pressure: clamp(patch.pressure ?? current.pressure, 0, 100),
    oxygen: clamp(patch.oxygen ?? current.oxygen, 0, 100),
  };
}

function averageRoomMetric(metric) {
  const values = Object.values(state.roomStates ?? {});
  if (!values.length) return 100;
  return values.reduce((sum, room) => sum + room[metric], 0) / values.length;
}

function damageSystem(key, amount) {
  if (!state.systemHp || !(key in state.systemHp)) return;
  if (systemDamageImmune(key)) return;
  const before = state.systemHp[key];
  state.systemHp[key] = clamp(before - amount, 0, 100);
  if (before > 0 && state.systemHp[key] <= 0) {
    if (key === "shields") state.shield = 0;
    if (triggerBypassWiring(key)) return;
    const system = systems.find((entry) => entry.key === key);
    log(`${system?.label ?? key} offline.`);
  }
}

function damageRandomSystem(amount) {
  const candidates = systems.filter((system) => !systemDamageImmune(system.key) && systemHealth(system.key) > 0);
  if (!candidates.length) return;
  const system = candidates[Math.floor(Math.random() * candidates.length)];
  damageSystem(system.key, amount);
  addFloatingText("INTERFERENCE", cellCenter(system.x, system.y), "#ffcf7a");
}

function repairSystem(key, amount) {
  if (!state.systemHp || !(key in state.systemHp)) return;
  if (systemDamageImmune(key)) {
    state.systemHp[key] = 100;
    return;
  }
  state.systemHp[key] = clamp(state.systemHp[key] + amount, 0, 100);
}

function systemDamageImmune(key) {
  return key === "crafting_table";
}

function systemHealth(key) {
  if (systemDamageImmune(key)) return 100;
  return state.systemHp?.[key] ?? 100;
}

function systemByKey(key) {
  return systems.find((system) => system.key === key) ?? null;
}

function systemNeedsRepair(key) {
  return systemHealth(key) < 100;
}

function systemReadyForUse(key) {
  return systemHealth(key) > 0;
}

function systemRepairLabel(system) {
  return systemHealth(system.key) <= 0 ? `${system.label} offline` : `${system.label} damaged`;
}

function requireSystemReady(key, action = "use") {
  if (systemReadyForUse(key)) return true;
  const system = systemByKey(key);
  const label = system?.label ?? key;
  log(`${label} needs repair before ${action}.`);
  return false;
}

function atlasTileSize(meta) {
  return Array.isArray(meta.tile) ? vec2(meta.tile[0], meta.tile[1]) : meta.tile;
}

function atlasFrame(sheetKey, frame = 0) {
  const meta = SHEET_META[sheetKey];
  return tile(frame, atlasTileSize(meta), meta.sheet);
}

function atlasFrameAt(sheetKey, column = 0, row = 0) {
  const meta = SHEET_META[sheetKey];
  return atlasFrame(sheetKey, row * meta.columns + column);
}

function drawAtlasFrame(sheetKey, frame, pos, size, tint) {
  if (tint) drawTile(pos, size, atlasFrame(sheetKey, frame), tint);
  else drawTile(pos, size, atlasFrame(sheetKey, frame));
}

function drawAtlasFrameAt(sheetKey, column, row, pos, size, tint) {
  if (tint) drawTile(pos, size, atlasFrameAt(sheetKey, column, row), tint);
  else drawTile(pos, size, atlasFrameAt(sheetKey, column, row));
}

function crewRow(roleKey) {
  return FRAME.crewRows[roleKey] ?? FRAME.crewRows.engineer;
}

function crewPortraitStyle(role) {
  return `--crew-color:${role.color}; --portrait-y:${-crewRow(role.key) * 32}px`;
}

function crewAnimFrame(roleKey) {
  const walkFrame = Math.floor(time * 7) % 2 ? FRAME.crew.walkA : FRAME.crew.walkB;
  const column = state.playerVelocity?.length() ? walkFrame : FRAME.crew.idle;
  return { column, row: crewRow(roleKey) };
}

function actionProgressFrame(ratio) {
  return clamp(Math.round(clamp(ratio, 0, 1) * 7), 0, 7);
}

function breachTileFrame(breach) {
  if (!breach) return FRAME.breachTiles.neutral;
  if (breach.sealed) return FRAME.breachTiles.sealed;
  if (breach.patched) return FRAME.breachTiles.patched;
  if (breach.severity === "crack") return FRAME.breachTiles.crack;
  if (breach.severity === "rupture") return FRAME.breachTiles.rupture;
  return FRAME.breachTiles.hole;
}

function weakSealTileFrame(seal) {
  return seal?.reopened ? FRAME.breachTiles.warningOpen : FRAME.breachTiles.patched;
}

function systemDamageFrame(systemKey, hp) {
  const columns = {
    reactor: 0,
    pilot: 1,
    weapons: 2,
    shields: 3,
    life_support: 4,
    engines: 5,
    medbay: 6,
    scrap_processor: 7,
    crafting_table: 8,
  };
  const column = columns[systemKey] ?? 0;
  const rowOffset = hp <= 0
    ? FRAME.systemDamage.offline
    : hp < 50
      ? FRAME.systemDamage.heavy
      : hp < 99
        ? FRAME.systemDamage.light
        : FRAME.systemDamage.ok;
  return rowOffset + column;
}

function ensureAudioContext() {
  if (!soundEnabled || typeof window === "undefined") return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioContext) audioContext = new AudioCtor();
  return audioContext;
}

function unlockAudio() {
  const ctx = ensureAudioContext();
  if (!ctx) return false;
  audioUnlocked = true;
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  updateMusicAsset();
  return true;
}

function playAssetSound(name) {
  if (!soundEnabled || !audioUnlocked || typeof Audio === "undefined") return false;
  const source = AUDIO_SFX[name];
  if (!source) return false;
  try {
    const audio = new Audio(source);
    audio.volume = clamp(sfxVolume, 0, 1);
    audio.preload = "auto";
    audio.play().catch(() => {});
    return true;
  } catch {
    return false;
  }
}

function stopBreachSound() {
  if (!breachSoundPlayer) return;
  const player = breachSoundPlayer;
  breachSoundPlayer = null;
  player.pause();
  try {
    player.currentTime = 0;
  } catch {}
}

function startBreachSound() {
  stopBreachSound();
  if (!soundEnabled || !audioUnlocked || typeof Audio === "undefined" || sfxVolume <= 0) return false;
  const source = AUDIO_SFX.breach;
  if (!source) return false;
  try {
    const player = new Audio(source);
    player.volume = clamp(sfxVolume, 0, 1);
    player.preload = "auto";
    player.addEventListener("ended", () => {
      if (breachSoundPlayer === player) breachSoundPlayer = null;
    }, { once: true });
    breachSoundPlayer = player;
    player.play().catch(() => {
      if (breachSoundPlayer === player) breachSoundPlayer = null;
    });
    return true;
  } catch {
    breachSoundPlayer = null;
    return false;
  }
}

function updateBreachSoundVolume() {
  if (!breachSoundPlayer) return;
  if (!soundEnabled || sfxVolume <= 0) {
    stopBreachSound();
    return;
  }
  breachSoundPlayer.volume = clamp(sfxVolume, 0, 1);
}

function targetMusicKey() {
  if (state?.storyIntroOpen) return "intro";
  if (state?.outcome === "win") return "win";
  if (state?.enemy) return "battle";
  return "peace";
}

function musicSourceAt(key, index = musicTrackIndexByKey[key] ?? 0) {
  const sources = AUDIO_MUSIC[key] ?? [];
  if (!sources.length) return "";
  return sources[((index % sources.length) + sources.length) % sources.length];
}

function syncMusicTrackIndex(key, source) {
  const sources = AUDIO_MUSIC[key] ?? [];
  const index = sources.indexOf(source);
  if (index >= 0) musicTrackIndexByKey[key] = index;
}

function advanceMusicTrack(key, source = currentMusicSource) {
  const sources = AUDIO_MUSIC[key] ?? [];
  if (!sources.length) return "";
  const currentIndex = sources.indexOf(source);
  const nextIndex = ((currentIndex >= 0 ? currentIndex : musicTrackIndexByKey[key] ?? 0) + 1) % sources.length;
  musicTrackIndexByKey[key] = nextIndex;
  const nextSource = sources[nextIndex];
  if (RESUMABLE_MUSIC_KEYS.has(key)) musicResumeStateByKey[key] = { source: nextSource, time: 0 };
  return nextSource;
}

function saveCurrentMusicPosition() {
  if (!musicPlayer || !RESUMABLE_MUSIC_KEYS.has(currentMusicKey) || !currentMusicSource) return;
  const duration = Number.isFinite(musicPlayer.duration) ? musicPlayer.duration : 0;
  let rawTime = Number.isFinite(musicPlayer.currentTime) ? musicPlayer.currentTime : 0;
  const saved = musicResumeStateByKey[currentMusicKey];
  if (
    currentMusicRequestedStartTime > 0
    && saved?.source === currentMusicSource
    && rawTime < currentMusicRequestedStartTime - 0.25
  ) {
    rawTime = currentMusicRequestedStartTime;
  }
  const time = duration > 0 ? Math.min(rawTime, Math.max(0, duration - 0.1)) : rawTime;
  syncMusicTrackIndex(currentMusicKey, currentMusicSource);
  musicResumeStateByKey[currentMusicKey] = { source: currentMusicSource, time };
}

function musicStartStateFor(key) {
  const sources = AUDIO_MUSIC[key] ?? [];
  if (!sources.length) return { source: "", time: 0 };
  if (!RESUMABLE_MUSIC_KEYS.has(key)) return { source: musicSourceAt(key), time: 0 };
  const saved = musicResumeStateByKey[key];
  if (saved?.source && sources.includes(saved.source)) {
    syncMusicTrackIndex(key, saved.source);
    return saved;
  }
  const source = musicSourceAt(key);
  musicResumeStateByKey[key] = { source, time: 0 };
  return { source, time: 0 };
}

function setMusicStartTime(player, time) {
  const startTime = Math.max(0, time);
  if (startTime <= 0) return;
  let attempts = 0;
  let applied = false;
  const applyTime = () => {
    if (applied) return;
    attempts += 1;
    try {
      const duration = Number.isFinite(player.duration) ? player.duration : 0;
      const boundedTime = duration > 0 ? Math.min(startTime, Math.max(0, duration - 0.1)) : startTime;
      if (Math.abs(player.currentTime - boundedTime) < 0.25) {
        applied = true;
        return;
      }
      player.currentTime = boundedTime;
      applied = true;
    } catch {}
  };
  if (player.readyState >= 1) applyTime();
  player.addEventListener("loadedmetadata", applyTime, { once: true });
  player.addEventListener("canplay", applyTime, { once: true });
  player.addEventListener("playing", applyTime, { once: true });
  window.setTimeout(() => {
    if (attempts < 4) applyTime();
  }, 120);
  window.setTimeout(() => {
    if (attempts < 5) applyTime();
  }, 420);
}

function stopMusicAsset(savePosition = true) {
  if (!musicPlayer) return;
  if (savePosition) saveCurrentMusicPosition();
  musicPlayer.pause();
  musicPlayer = null;
  currentMusicKey = "";
  currentMusicSource = "";
  currentMusicRequestedStartTime = 0;
}

function handleMusicEnded(key, source) {
  if (key !== currentMusicKey || source !== currentMusicSource) return;
  const sources = AUDIO_MUSIC[key] ?? [];
  if (!RESUMABLE_MUSIC_KEYS.has(key) && sources.length <= 1) {
    stopMusicAsset(false);
    return;
  }
  advanceMusicTrack(key, source);
  stopMusicAsset(false);
  updateMusicAsset();
}

function updateMusicAsset() {
  const key = targetMusicKey();
  const introMusic = key === "intro";
  if (
    !soundEnabled
    || !audioUnlocked
    || typeof Audio === "undefined"
    || state?.tutorialOpen
    || (!introMusic && state?.mode !== "playing")
    || (!introMusic && state?.paused && !state?.outcome)
    || musicVolume <= 0
  ) {
    stopMusicAsset();
    return false;
  }
  if (!AUDIO_MUSIC[key]?.length) return false;
  try {
    if (currentMusicKey !== key || !musicPlayer) {
      if (musicPlayer && currentMusicKey !== key) saveCurrentMusicPosition();
      const { source, time } = musicStartStateFor(key);
      if (!source) return false;
      stopMusicAsset(false);
      musicPlayer = new Audio(source);
      musicPlayer.loop = false;
      musicPlayer.preload = "auto";
      musicPlayer.addEventListener("ended", () => handleMusicEnded(key, source), { once: true });
      currentMusicKey = key;
      currentMusicSource = source;
      currentMusicRequestedStartTime = time;
      setMusicStartTime(musicPlayer, time);
      musicPlayer.play().catch(() => {});
    }
    musicPlayer.volume = clamp(musicVolume, 0, 1);
    return true;
  } catch {
    stopMusicAsset();
    return false;
  }
}

function playTone(frequency, duration = 0.08, volume = 0.08, type = "square", delay = 0, endFrequency = frequency, category = "sfx") {
  const ctx = ensureAudioContext();
  if (!ctx) return false;
  try {
    const scaledVolume = volume * (category === "music" ? musicVolume : sfxVolume);
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== frequency) oscillator.frequency.linearRampToValueAtTime(endFrequency, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, scaledVolume), start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
    return true;
  } catch {
    return false;
  }
}

function playNoise(duration = 0.12, volume = 0.05, delay = 0, category = "sfx") {
  const ctx = ensureAudioContext();
  if (!ctx) return false;
  try {
    const scaledVolume = volume * (category === "music" ? musicVolume : sfxVolume);
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      const fade = 1 - i / sampleCount;
      data[i] = (Math.random() * 2 - 1) * fade;
    }
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;
    source.buffer = buffer;
    gain.gain.setValueAtTime(Math.max(0.0001, scaledVolume), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(gain).connect(ctx.destination);
    source.start(start);
    source.stop(start + duration + 0.02);
    return true;
  } catch {
    return false;
  }
}

function sfx(name) {
  if (!soundEnabled || !audioUnlocked) return false;
  if (name === "breach") return startBreachSound();
  if (playAssetSound(name)) return true;
  switch (name) {
    case "click":
      playTone(740, 0.025, 0.032, "triangle");
      return playTone(1180, 0.018, 0.02, "sine", 0.018);
    case "start":
      playTone(160, 0.11, 0.06, "sawtooth", 0, 240);
      playTone(320, 0.1, 0.045, "triangle", 0.08, 520);
      return playTone(640, 0.12, 0.035, "sine", 0.17, 740);
    case "map":
      playTone(540, 0.035, 0.035, "square", 0, 760);
      return playTone(880, 0.055, 0.028, "triangle", 0.045, 580);
    case "bulkheadClose":
      playTone(190, 0.075, 0.065, "sawtooth", 0, 120);
      playTone(72, 0.08, 0.045, "square", 0.055, 60);
      return playNoise(0.08, 0.035, 0.02);
    case "bulkheadOpen":
      playNoise(0.045, 0.018);
      return playTone(150, 0.09, 0.045, "triangle", 0, 310);
    case "weapon":
      playTone(920, 0.055, 0.075, "square", 0, 420);
      playTone(1320, 0.035, 0.045, "triangle", 0.025, 860);
      return playNoise(0.055, 0.028, 0.015);
    case "shield":
      playTone(360, 0.12, 0.06, "sine", 0, 170);
      return playTone(720, 0.08, 0.025, "triangle", 0.015, 520);
    case "hullHit":
      playNoise(0.22, 0.085);
      playTone(95, 0.18, 0.06, "sawtooth", 0, 52);
      return playTone(48, 0.16, 0.04, "square", 0.05, 38);
    case "fire":
      playNoise(0.22, 0.055);
      return playTone(72, 0.09, 0.025, "sawtooth", 0.04, 44);
    case "spark":
      playTone(1140, 0.026, 0.038, "square");
      playTone(1620, 0.018, 0.024, "triangle", 0.018, 980);
      return playNoise(0.035, 0.018, 0.01);
    case "critical":
      playTone(92, 0.16, 0.055, "sawtooth", 0, 44);
      playTone(520, 0.05, 0.03, "square", 0.06, 320);
      return playNoise(0.24, 0.06, 0.02);
    case "processor":
      playTone(118, 0.08, 0.03, "sawtooth", 0, 86);
      return playNoise(0.055, 0.018, 0.02);
    case "crewHit":
      playTone(210, 0.08, 0.038, "triangle", 0, 150);
      return playNoise(0.06, 0.018, 0.025);
    case "repair":
      playTone(340, 0.045, 0.038, "triangle");
      playTone(520, 0.045, 0.034, "triangle", 0.045);
      return playTone(720, 0.075, 0.032, "sine", 0.09);
    case "craft":
      playTone(260, 0.032, 0.042, "square");
      playNoise(0.04, 0.018, 0.025);
      playTone(460, 0.04, 0.036, "square", 0.05);
      return playTone(760, 0.065, 0.032, "triangle", 0.095);
    case "reward":
      playTone(560, 0.055, 0.04, "triangle");
      playTone(740, 0.055, 0.038, "triangle", 0.055);
      return playTone(1040, 0.09, 0.036, "sine", 0.11);
    case "win":
      playTone(260, 0.12, 0.05, "triangle");
      playTone(390, 0.12, 0.05, "triangle", 0.1);
      playTone(520, 0.14, 0.05, "triangle", 0.21);
      return playTone(780, 0.24, 0.045, "sine", 0.35);
    case "loss":
      playTone(170, 0.16, 0.06, "sawtooth", 0, 98);
      playNoise(0.18, 0.035, 0.08);
      return playTone(72, 0.28, 0.052, "sawtooth", 0.16, 42);
    default:
      return playTone(420, 0.04, 0.03, "square");
  }
}

function audioAlarmActive() {
  return state.mode === "playing" && (state.hull < 36 || state.oxygen < 46);
}

function updateAudio(dt) {
  if (!state?.breach && breachSoundPlayer) stopBreachSound();
  if (!soundEnabled || !audioUnlocked || state.mode !== "playing" || state.paused) {
    if (!soundEnabled || state.mode !== "playing") stopBreachSound();
    return;
  }
  updateBreachSoundVolume();
  const assetMusicActive = updateMusicAsset();
  musicPulseTimer -= dt;
  alarmPulseTimer -= dt;
  processorLoopTimer -= dt;
  if (!assetMusicActive && musicPulseTimer <= 0) {
    musicPulseTimer = state.enemy ? 1.4 : 2.2;
    const base = state.enemy ? 82 : 62;
    playTone(base, 0.38, 0.018, "sine", 0, base * 1.01, "music");
    playTone(base * 1.5, 0.32, 0.012, "triangle", 0.12, base * 1.48, "music");
  }
  if (audioAlarmActive() && alarmPulseTimer <= 0) {
    alarmPulseTimer = state.breach ? 0.72 : 1.05;
    if (!playAssetSound(state.oxygen < 46 ? "oxygenAlarm" : "hullHit")) {
      playTone(620, 0.08, 0.035, "square");
      playTone(360, 0.12, 0.028, "square", 0.09);
    }
  }
  if (state.scrapProcessor.active && processorLoopTimer <= 0) {
    processorLoopTimer = 0.5;
    sfx("processor");
  }
}

function systemAtlas(system) {
  if (system.key === "scrap_processor") return { sheet: "workshop", frame: FRAME.workshop.processorOn, size: vec2(0.82, 0.82) };
  if (system.key === "crafting_table") return { sheet: "workshop", frame: FRAME.workshop.craftingTable, size: vec2(0.82, 0.82) };
  const systemFrames = {
    reactor: FRAME.systems.reactor,
    pilot: FRAME.systems.pilot,
    weapons: FRAME.systems.weapons,
    shields: FRAME.systems.shields,
    life_support: FRAME.systems.lifeSupport,
    engines: FRAME.systems.engines,
    medbay: FRAME.systems.medbay,
  };
  const frame = systemFrames[system.key] ?? FRAME.systems.reactor;
  return { sheet: "systems", frame, size: vec2(0.66, 0.66) };
}

function log(message) {
  state.log.unshift(message);
  state.log = state.log.slice(0, 8);
}

function addFloatingText(text, pos, color = "#f8fbff") {
  if (!state?.floaters) return;
  state.floaters.push({ text, x: pos.x, y: pos.y, color, timer: 1.4, duration: 1.4 });
}

function bindKeyboard() {
  window.addEventListener("keydown", (event) => {
    if (event.isTrusted) unlockAudio();
    if (!event.repeat) {
      pressedKeys.add(event.code);
      pressedKeys.add(event.key);
      pressedKeys.add(event.key.toLowerCase());
    }
    heldKeys.add(event.code);
    heldKeys.add(event.key);
    heldKeys.add(event.key.toLowerCase());
  });
  window.addEventListener("keyup", (event) => {
    heldKeys.delete(event.code);
    heldKeys.delete(event.key);
    heldKeys.delete(event.key.toLowerCase());
  });
}

function wasPressed(...keys) {
  return keys.some((key) => keyWasPressed(key) || pressedKeys.has(key));
}

function isDown(...keys) {
  return keys.some((key) => keyIsDown(key) || heldKeys.has(key));
}

function resetGame({ selectedCrew = 0, galaxy = createGalaxyMap() } = {}) {
  stopBreachSound();
  const storageCrates = createStorageCrates();
  state = {
    mode: "menu",
    uiScreen: UI_SCREEN.title,
    paused: false,
    outcome: "",
    runTime: 0,
    eventCount: 0,
    objective: "Hold the ship together until the jump vector stabilizes.",
    selectedCrew,
    crewStatus: createCrewStatus(),
    player: cellCenter(11, 2),
    playerVelocity: vec2(),
    path: [],
    moveTarget: null,
    pendingAction: "",
    routeFeedback: null,
    hull: 100,
    shield: 48,
    oxygen: 100,
    roomStates: initialRoomStates(),
    systemHp: initialSystemHp(),
    scrap: 0,
    metal: 0,
    parts: 0,
    inventory: {
      patchKits: 0,
      medGel: 0,
      capacitors: 0,
      researchData: 0,
    },
    storageCrates,
    deviceSlots: {
      scrapProcessorInventory: createSlots(4),
      researchInventory: createSlots(4),
    },
    scrapProcessor: {
      powered: true,
      active: false,
      progress: 0,
      duration: 1,
      processed: 0,
      remaining: 0,
      unlimited: false,
      outputBlocked: false,
    },
    patchKitCrafter: {
      active: false,
      progress: 0,
      duration: 1,
      processed: 0,
      remaining: 0,
      unlimited: false,
      materialBlocked: false,
      outputBlocked: false,
    },
    research: createResearchState(),
    upgradeCharges: createUpgradeChargeState(),
    upgradePopup: { timer: 0, duration: 0, x: 0, y: 0, title: "", detail: "" },
    enemy: null,
    inventoryOpen: false,
    inventoryCrate: 0,
    storageOpen: false,
    activeStorageCrate: -1,
    processorOpen: false,
    craftingOpen: false,
    popupPositions: {},
    optionsOpen: false,
    debugOpen: false,
    creditsOpen: false,
    storyIntroGateOpen: true,
    storyIntroOpen: false,
    storyIntroSlide: 0,
    storyIntroStartsRun: false,
    tutorialOpen: false,
    tutorialSlide: 0,
    tutorialResumeOnClose: false,
    tutorialPreview: null,
    shipDrillIndex: -1,
    galaxyOpen: false,
    galaxyDestinationId: "",
    galaxyDebugFlyEverywhere: false,
    galaxyRouteBlockedFlash: 0,
    galaxyShop: { open: false, nodeId: "", stock: {}, tab: "buy" },
    galaxyEvent: null,
    recoveredMaintenanceCode: false,
    galaxy,
    popupStack: [],
    powerOpen: false,
    power: {
      reactorOutput: 4,
      shields: 1,
      weapons: 1,
      engines: 1,
      lifeSupport: 1,
      medbay: 0,
      evasiveTimer: 0,
      evasiveDodgeBonus: 0,
    },
    powerTransferQueue: [],
    powerTransferActive: null,
    powerTransferPopup: { timer: 0, entries: [] },
    reactorBoostTimer: 0,
    reactorBoostBonus: 0,
    shieldBoostTimer: 0,
    shieldBoostBonus: 0,
    engineBoostTimer: 0,
    engineBoostBonus: 0,
    weaponCharge: 34,
    autoFire: true,
    autoFireDelayTimer: 0,
    breach: null,
    weakSeals: [],
    breachTimer: 0,
    breachInputCooldown: 0,
    heavyBreachWarningTimer: 0,
    heavyBreachWarningDuration: 0,
    heavyBreachWarningSystem: "",
    fires: [],
    medbayReviveTimer: 0,
    medbayReviveNoticeCooldown: 0,
    oxygenTunnelTimer: 0,
    oxygenTunnelCrew: "",
    floaters: [],
    bulkheadClosed: {},
    bulkheadClosing: {},
    task: null,
    prompt: "",
    rewardText: "",
    rewardTimer: 0,
    shake: 0,
    shieldHitFlash: 0,
    hullHitFlash: 0,
    crewHitFlash: 0,
    weaponFlash: 0,
    shakeProfile: { timer: 0, duration: 0, strength: 0, frequency: 80 },
    hitStopTimer: 0,
    impactRings: [],
    particles: [],
    log: [
      "Autopilot memory is drifting. Keep the ship aligned.",
      "Choose a role, then start the run.",
    ],
  };
  refreshResourceTotals();
}

function setUiScreen(screen, { refreshMusic = true } = {}) {
  state.uiScreen = screen;
  if (screen === UI_SCREEN.title) {
    state.mode = "menu";
    state.paused = false;
    state.optionsOpen = false;
    state.debugOpen = false;
    state.creditsOpen = false;
    stopMusicAsset();
    return;
  }
  if (screen === UI_SCREEN.playing) {
    state.mode = "playing";
    state.paused = false;
    state.optionsOpen = false;
    state.debugOpen = false;
    state.creditsOpen = false;
    if (refreshMusic) updateMusicAsset();
    return;
  }
  if (screen === UI_SCREEN.paused || screen === UI_SCREEN.tutorialRestart) {
    state.mode = "playing";
    state.paused = true;
    state.optionsOpen = false;
    state.debugOpen = false;
    state.creditsOpen = false;
    stopMusicAsset();
    return;
  }
  if (screen === UI_SCREEN.options) {
    state.mode = state.mode === "menu" ? "menu" : "playing";
    state.paused = state.mode === "playing";
    state.optionsOpen = true;
    state.debugOpen = false;
    state.creditsOpen = false;
    stopMusicAsset();
    return;
  }
  if (screen === UI_SCREEN.debug) {
    state.mode = "playing";
    state.paused = true;
    state.optionsOpen = false;
    state.debugOpen = true;
    state.creditsOpen = false;
    stopMusicAsset();
    return;
  }
  if (screen === UI_SCREEN.credits) {
    state.mode = "playing";
    state.paused = true;
    state.optionsOpen = false;
    state.debugOpen = false;
    state.creditsOpen = true;
    stopMusicAsset();
    return;
  }
  if (screen === UI_SCREEN.gameover) {
    state.mode = "playing";
    state.paused = true;
    state.optionsOpen = false;
    state.debugOpen = false;
    state.creditsOpen = false;
    updateMusicAsset();
  }
}

function togglePauseScreen() {
  if (state.uiScreen === UI_SCREEN.options) {
    setUiScreen(state.mode === "menu" ? UI_SCREEN.title : UI_SCREEN.paused);
  } else if (state.uiScreen === UI_SCREEN.debug) {
    setUiScreen(UI_SCREEN.paused);
  } else if (state.uiScreen === UI_SCREEN.credits || state.uiScreen === UI_SCREEN.tutorialRestart) {
    setUiScreen(UI_SCREEN.paused);
  } else if (state.outcome) {
    return;
  } else if (state.paused) {
    setUiScreen(UI_SCREEN.playing);
  } else {
    setUiScreen(UI_SCREEN.paused);
  }
}

function returnToModeMenu() {
  const selectedCrew = state.selectedCrew;
  resetGame();
  state.selectedCrew = selectedCrew;
  setUiScreen(UI_SCREEN.title);
  lastHudSignature = "";
  updateHud();
}

function refreshStoryHud() {
  updatePrompt();
  invalidateHud();
  updateHud();
}

function openStoryIntro(startsRun = false) {
  if (state.storyIntroOpen) return false;
  if (state.tutorialOpen) closeTutorial(false);
  state.storyIntroGateOpen = false;
  state.storyIntroOpen = true;
  state.storyIntroSlide = 0;
  state.storyIntroStartsRun = startsRun;
  state.paused = state.mode === "playing" ? true : state.paused;
  refreshStoryHud();
  updateMusicAsset();
  return true;
}

function startStoryIntroGate() {
  if (!state.storyIntroGateOpen && state.storyIntroOpen) return false;
  state.storyIntroGateOpen = false;
  return openStoryIntro(false);
}

function confirmStoryIntro() {
  if (!state.storyIntroOpen) return false;
  const shouldStartRun = state.storyIntroStartsRun;
  state.storyIntroOpen = false;
  state.storyIntroGateOpen = false;
  state.storyIntroSlide = 0;
  state.storyIntroStartsRun = false;
  if (currentMusicKey === "intro") stopMusicAsset(false);
  if (shouldStartRun) beginRun();
  else {
    refreshStoryHud();
    updateMusicAsset();
  }
  return true;
}

function nextStoryIntroSlide() {
  if (!state.storyIntroOpen) return false;
  if (state.storyIntroSlide >= STORY_INTRO_SLIDES.length - 1) return confirmStoryIntro();
  state.storyIntroSlide = clamp(state.storyIntroSlide + 1, 0, STORY_INTRO_SLIDES.length - 1);
  refreshStoryHud();
  return true;
}

function previousStoryIntroSlide() {
  if (!state.storyIntroOpen || state.storyIntroSlide <= 0) return false;
  state.storyIntroSlide = clamp(state.storyIntroSlide - 1, 0, STORY_INTRO_SLIDES.length - 1);
  refreshStoryHud();
  return true;
}

function skipStoryIntro() {
  return confirmStoryIntro();
}

function closeTutorialContextPopups() {
  state.powerOpen = false;
  state.processorOpen = false;
  state.craftingOpen = false;
  state.inventoryOpen = false;
  state.storageOpen = false;
  state.activeStorageCrate = -1;
  state.galaxyOpen = false;
  state.galaxyDestinationId = "";
  if (state.galaxyEvent) state.galaxyEvent.open = false;
  if (state.galaxyShop) state.galaxyShop.open = false;
  for (const id of ["power", "processor", "crafting", "inventory", "storage_crate", "galaxy", "galaxy_event", "galaxy_shop"]) {
    markPopupClosed(id);
  }
}

function openTutorialContextPopup(panel) {
  if (panel === "power") {
    state.powerOpen = true;
    markPopupOpened("power");
    return;
  }
  if (panel === "processor") {
    state.processorOpen = true;
    markPopupOpened("processor");
    return;
  }
  if (panel === "research") {
    state.craftingOpen = true;
    markPopupOpened("crafting");
    return;
  }
  if (panel === "inventory_storage") {
    state.inventoryOpen = true;
    state.storageOpen = true;
    state.activeStorageCrate = 0;
    markPopupOpened("inventory");
    markPopupOpened("storage_crate");
    return;
  }
  if (panel === "galaxy") {
    state.galaxyOpen = true;
    markPopupOpened("galaxy");
  }
}

function currentTutorialSlide() {
  const index = clamp(state.tutorialSlide || 0, 0, TUTORIAL_SLIDES.length - 1);
  return TUTORIAL_SLIDES[index];
}

function applyTutorialSlideContext(slide = currentTutorialSlide()) {
  if (!state.tutorialOpen) return;
  closeTutorialContextPopups();
  state.tutorialPreview = slide.preview || null;
  openTutorialContextPopup(slide.panel);
  invalidateHud();
}

function openTutorial({ resumeOnClose = false } = {}) {
  if (state.mode !== "playing" || state.outcome) return false;
  if (state.storyIntroOpen) {
    state.storyIntroOpen = false;
    state.storyIntroStartsRun = false;
  }
  state.tutorialOpen = true;
  state.tutorialSlide = 0;
  state.tutorialResumeOnClose = Boolean(resumeOnClose);
  state.paused = true;
  stopMusicAsset(false);
  applyTutorialSlideContext();
  updatePrompt();
  updateHud();
  return true;
}

function closeTutorial(allowResume = true) {
  if (!state.tutorialOpen) return false;
  const shouldResume = allowResume && state.tutorialResumeOnClose && state.mode === "playing" && !state.outcome;
  closeTutorialContextPopups();
  state.tutorialOpen = false;
  state.tutorialSlide = 0;
  state.tutorialResumeOnClose = false;
  state.tutorialPreview = null;
  if (shouldResume) {
    state.uiScreen = UI_SCREEN.playing;
    state.paused = false;
    updateMusicAsset();
  } else if (state.mode === "playing" && !state.outcome) {
    state.uiScreen = UI_SCREEN.paused;
    state.paused = true;
    stopMusicAsset();
  }
  invalidateHud();
  updatePrompt();
  updateHud();
  return true;
}

function nextTutorialSlide() {
  if (!state.tutorialOpen) return false;
  if (state.tutorialSlide >= TUTORIAL_SLIDES.length - 1) return closeTutorial(true);
  state.tutorialSlide = clamp(state.tutorialSlide + 1, 0, TUTORIAL_SLIDES.length - 1);
  applyTutorialSlideContext();
  updateHud();
  return true;
}

function previousTutorialSlide() {
  if (!state.tutorialOpen || state.tutorialSlide <= 0) return false;
  state.tutorialSlide = clamp(state.tutorialSlide - 1, 0, TUTORIAL_SLIDES.length - 1);
  applyTutorialSlideContext();
  updateHud();
  return true;
}

function skipTutorial() {
  return closeTutorial(true);
}

function applyScenarioFromUrl() {
  const scenario = new URLSearchParams(window.location.search).get("scenario");
  if (!scenario) return;
  if (scenario === "normal") {
    beginRun({ skipDrill: true });
  } else if (scenario === "combat") {
    beginRun({ skipDrill: true });
    startCombat("corsair_raider");
  } else if (scenario === "combat_hit") {
    beginRun({ skipDrill: true });
    startCombat("breach_cutter");
    state.weaponCharge = 100;
    fireWeapon(true);
    state.shieldHitFlash = 1.4;
    state.weaponFlash = 1.6;
  } else if (scenario === "heavy") {
    beginRun({ skipDrill: true });
    startCombat("breach_cutter");
  } else if (scenario === "breach") {
    beginRun({ skipDrill: true });
    spawnBreach();
  } else if (scenario === "weak_seal") {
    beginRun({ skipDrill: true });
    state.weakSeals = [{ x: 19, y: 10, room: "Engineering", severity: "hole", reopened: false }];
  } else if (scenario === "fire") {
    beginRun({ skipDrill: true });
    spawnFire("Engineering");
    spawnFire("Weapons");
  } else if (scenario === "inventory") {
    beginRun({ skipDrill: true });
    state.inventoryOpen = true;
  } else if (scenario === "panels") {
    beginRun({ skipDrill: true });
    spawnBreach();
    state.inventoryOpen = true;
    addInventoryItem("metal", 3, "character");
    addInventoryItem("parts", 2, "storage");
  } else if (scenario === "galaxy") {
    beginRun({ skipDrill: true });
    state.galaxyOpen = true;
  }
}

function beginRun({ skipDrill = false } = {}) {
  if (currentMusicKey === "intro") stopMusicAsset(false);
  state.storyIntroGateOpen = false;
  state.storyIntroOpen = false;
  state.storyIntroSlide = 0;
  state.storyIntroStartsRun = false;
  state.tutorialOpen = false;
  state.tutorialSlide = 0;
  state.tutorialResumeOnClose = false;
  state.tutorialPreview = null;
  state.galaxyEvent = null;
  markPopupClosed("galaxy_event");
  setUiScreen(UI_SCREEN.playing);
  state.outcome = "";
  sfx("start");
  log(`${crewRoles[state.selectedCrew].name} takes point.`);
  if (!skipDrill) {
    state.shipDrillIndex = 0;
    spawnFire("Bridge", { x: 13, y: 2 }, { drill: true });
  }
  updatePrompt();
}

function endRun(outcome, message) {
  if (state.outcome) return;
  stopBreachSound();
  state.outcome = outcome;
  setUiScreen(UI_SCREEN.gameover);
  sfx(outcome === "win" ? "win" : "loss");
  updateMusicAsset();
  log(message);
}

function showReward(text, pos = state.player) {
  state.rewardText = text;
  state.rewardTimer = 2.2;
  sfx("reward");
  addImpactRing(pos, "#fff0a6", 0.95, 0.55);
  addParticles(pos, "#fff0a6", 10, 1.15, 0.7, 0.06);
  addFloatingText(text, pos, "#fff0a6");
}

function allStorageSlots() {
  return state.storageCrates.flatMap((crate) => crate.slots);
}

function activeStorageSlots() {
  if (state.storageOpen && state.activeStorageCrate >= 0) {
    return state.storageCrates[state.activeStorageCrate]?.slots ?? allStorageSlots();
  }
  return allStorageSlots();
}

function activeCrewInventory() {
  return currentCrewStatus()?.inventory ?? [];
}

function slotSourceTouchesStorage(source) {
  return source === "char" || source?.startsWith?.("crate");
}

function playInventoryMoveSound(fromSource = "", toSource = "") {
  if (slotSourceTouchesStorage(fromSource) || slotSourceTouchesStorage(toSource)) sfx("shipStorage");
  else sfx("itemTransfer");
}

function setInventoryOpen(open) {
  if (state.inventoryOpen === open) return false;
  state.inventoryOpen = open;
  if (open) markPopupOpened("inventory");
  else markPopupClosed("inventory");
  sfx(open ? "inventoryOpen" : "inventoryClose");
  invalidateHud();
  updateHud();
  return true;
}

function toggleInventory() {
  return setInventoryOpen(!state.inventoryOpen);
}

function markPopupOpened(id) {
  if (!id) return;
  state.popupStack = (state.popupStack || []).filter((entry) => entry !== id);
  state.popupStack.push(id);
}

function markPopupClosed(id) {
  if (!id) return;
  state.popupStack = (state.popupStack || []).filter((entry) => entry !== id);
}

function setRouteBlockedFlash() {
  state.galaxyRouteBlockedFlash = 0.55;
}

function setProcessorOpen(open, quiet = false) {
  if (state.processorOpen === open) return false;
  state.processorOpen = open;
  if (open) {
    openWorkshopStorageWithMachine();
    markPopupOpened("processor");
  } else markPopupClosed("processor");
  sfx(open ? "inventoryOpen" : "inventoryClose");
  if (!quiet) log(open ? "Processor opened." : "Processor closed.");
  invalidateHud();
  updateHud();
  return true;
}

function setCraftingOpen(open, quiet = false) {
  if (state.craftingOpen === open) return false;
  state.craftingOpen = open;
  if (open) {
    openWorkshopStorageWithMachine();
    markPopupOpened("crafting");
  } else markPopupClosed("crafting");
  sfx(open ? "craftingOpen" : "inventoryClose");
  if (!quiet) log(open ? "Research opened." : "Research closed.");
  invalidateHud();
  updateHud();
  return true;
}

function closePopupById(id) {
  switch (id) {
    case "galaxy":
      return state.galaxyOpen ? setGalaxyOpen(false) : false;
    case "galaxy_event":
      return state.galaxyEvent?.open ? closeGalaxyEvent() : false;
    case "galaxy_shop":
      return state.galaxyShop?.open ? closeGalaxyShop() : false;
    case "power":
      return state.powerOpen ? closePilotPowerMenu() : false;
    case "inventory":
      return state.inventoryOpen ? setInventoryOpen(false) : false;
    case "processor":
      return state.processorOpen ? setProcessorOpen(false) : false;
    case "crafting":
      return state.craftingOpen ? setCraftingOpen(false) : false;
    case "storage_crate":
      return state.storageOpen ? closeStorageCrate() : false;
    default:
      return false;
  }
}

function closeTopPopup() {
  const stack = state.popupStack || [];
  while (stack.length) {
    const id = stack.pop();
    if (closePopupById(id)) {
      state.popupStack = stack;
      invalidateHud();
      updateHud();
      return true;
    }
  }
  state.popupStack = [];
  return false;
}

function setGalaxyOpen(open) {
  if (state.galaxyOpen === open) return false;
  if (open && state.enemy) {
    log("Galaxy Map locked during combat.");
    sfx("inventoryInvalid");
    return false;
  }
  state.galaxyOpen = open;
  state.galaxyDestinationId = "";
  if (open) markPopupOpened("galaxy");
  else markPopupClosed("galaxy");
  invalidateHud();
  updateHud();
  sfx(open ? "map" : "mapClose");
  return true;
}

function scrapProcessorInventorySlots() {
  if (!state.deviceSlots.scrapProcessorInventory) {
    const sharedSlots = createSlots(4);
    for (const slots of [state.deviceSlots.scrapProcessorInput, state.deviceSlots.scrapProcessorOutput]) {
      if (!Array.isArray(slots)) continue;
      for (const slot of slots) {
        if (slot?.item && slot.amount > 0) addItemToSlots(sharedSlots, slot.item, slot.amount);
      }
    }
    state.deviceSlots.scrapProcessorInventory = sharedSlots;
  }
  delete state.deviceSlots.scrapProcessorInput;
  delete state.deviceSlots.scrapProcessorOutput;
  return state.deviceSlots.scrapProcessorInventory;
}

function researchInventorySlots() {
  state.deviceSlots ??= {};
  if (!Array.isArray(state.deviceSlots.researchInventory)) state.deviceSlots.researchInventory = createSlots(4);
  return state.deviceSlots.researchInventory;
}

function processorMetalCount() {
  return countItemInSlots(scrapProcessorInventorySlots(), "metal");
}

function removeProcessorMetal(amount) {
  const removed = removeItemFromSlots(scrapProcessorInventorySlots(), "metal", amount);
  if (removed) refreshResourceTotals();
  return removed;
}

function researchDataCount() {
  return countInventoryItem("research_data");
}

function countInventoryItem(item) {
  return countItemInSlots(activeCrewInventory(), item)
    + countItemInSlots(allStorageSlots(), item)
    + countItemInSlots(scrapProcessorInventorySlots(), item)
    + countItemInSlots(researchInventorySlots(), item);
}

function refreshResourceTotals() {
  state.scrap = countInventoryItem("scrap");
  state.metal = countInventoryItem("metal");
  state.parts = countInventoryItem("parts");
  state.inventory.patchKits = countInventoryItem("patch_kit");
  state.inventory.medGel = countInventoryItem("med_gel");
  state.inventory.capacitors = countInventoryItem("capacitor");
  state.inventory.researchData = countInventoryItem("research_data");
}

function addInventoryItem(item, amount, target = "storage") {
  let remaining = amount;
  if (target === "character") remaining = addItemToSlots(activeCrewInventory(), item, remaining);
  if (remaining > 0) remaining = addItemToSlots(allStorageSlots(), item, remaining);
  if (remaining > 0 && target !== "character") remaining = addItemToSlots(activeCrewInventory(), item, remaining);
  refreshResourceTotals();
  return remaining === 0;
}

function removeInventoryItem(item, amount) {
  const sources = [
    activeCrewInventory(),
    scrapProcessorInventorySlots(),
    researchInventorySlots(),
    allStorageSlots(),
  ];
  let remaining = amount;
  for (const slots of sources) {
    const available = countItemInSlots(slots, item);
    if (!available) continue;
    const take = Math.min(available, remaining);
    removeItemFromSlots(slots, item, take);
    remaining -= take;
    if (remaining <= 0) {
      refreshResourceTotals();
      return true;
    }
  }
  refreshResourceTotals();
  return false;
}

function spendableInventorySlotGroups() {
  return [
    activeCrewInventory(),
    scrapProcessorInventorySlots(),
    researchInventorySlots(),
    allStorageSlots(),
  ];
}

function countSpendableInventoryItem(item) {
  return spendableInventorySlotGroups().reduce((sum, slots) => sum + countItemInSlots(slots, item), 0);
}

function canPayItem(item, amount) {
  return amount <= 0 || countSpendableInventoryItem(item) >= amount;
}

function spendItem(item, amount) {
  if (amount <= 0) return true;
  if (!canPayItem(item, amount)) return false;
  let remaining = amount;
  for (const slots of spendableInventorySlotGroups()) {
    if (remaining <= 0) break;
    const available = countItemInSlots(slots, item);
    if (!available) continue;
    const take = Math.min(available, remaining);
    removeItemFromSlots(slots, item, take);
    remaining -= take;
  }
  refreshResourceTotals();
  return remaining <= 0;
}

function transferFirstItem(fromSlots, toSlots, item = "") {
  const slot = fromSlots.find((entry) => entry.amount > 0 && (!item || entry.item === item));
  if (!slot) return false;
  const movedItem = slot.item;
  if (addItemToSlots(toSlots, movedItem, 1) > 0) return false;
  removeItemFromSlots(fromSlots, movedItem, 1);
  refreshResourceTotals();
  return true;
}

function ensureItemInSlots(targetSlots, item, amount = 1) {
  const neededAmount = Math.max(0, amount);
  if (!item || countItemInSlots(targetSlots, item) >= neededAmount) return true;
  const sources = [activeCrewInventory(), allStorageSlots()];
  for (const sourceSlots of sources) {
    if (sourceSlots === targetSlots) continue;
    while (countItemInSlots(targetSlots, item) < neededAmount && slotsHaveSpace(targetSlots, item)) {
      if (!transferFirstItem(sourceSlots, targetSlots, item)) break;
    }
    if (countItemInSlots(targetSlots, item) >= neededAmount) return true;
  }
  return countItemInSlots(targetSlots, item) >= neededAmount;
}

function ensureProcessorItem(item, amount = 1) {
  return ensureItemInSlots(scrapProcessorInventorySlots(), item, amount);
}

function machineInputSources(sourceSlots = null) {
  if (!sourceSlots) return [activeCrewInventory()];
  if (!Array.isArray(sourceSlots)) return [];
  return Array.isArray(sourceSlots[0]) ? sourceSlots : [sourceSlots];
}

function reserveMachineInput(machineSlots, item, targetAmount, sourceSlots = null) {
  const target = Math.max(0, targetAmount);
  for (const source of machineInputSources(sourceSlots)) {
    if (!Array.isArray(source) || source === machineSlots) continue;
    while (countItemInSlots(machineSlots, item) < target && slotsHaveSpace(machineSlots, item)) {
      if (!transferFirstItem(source, machineSlots, item)) break;
    }
    if (countItemInSlots(machineSlots, item) >= target) break;
  }
  const reserved = countItemInSlots(machineSlots, item);
  return { item, target, reserved, ready: reserved >= target };
}

function reserveMachineRecipeInputs(machineSlots, recipe, outputCount, sourceSlots = null) {
  const result = {};
  for (const [item, costPerOutput] of Object.entries(recipe)) {
    result[item] = reserveMachineInput(machineSlots, item, outputCount * costPerOutput, sourceSlots);
  }
  return result;
}

function machineInputCapacity(machineSlots) {
  return machineSlots.length * INVENTORY_MAX_STACK;
}

function loadScrapProcessor(silent = false) {
  if (!systemReadyForUse("scrap_processor")) {
    if (!silent) log("Processor needs repair before loading.");
    return false;
  }
  const machineSlots = scrapProcessorInventorySlots();
  if (!slotsHaveSpace(machineSlots, "scrap")) {
    if (!silent) log("Processor bay is full.");
    return false;
  }
  if (!ensureItemInSlots(machineSlots, "scrap", countItemInSlots(machineSlots, "scrap") + 1)) {
    if (!silent) log("No scrap available for processor bay.");
    return false;
  }
  state.scrapProcessor.outputBlocked = false;
  if (!silent) log("Scrap loaded into processor bay.");
  return true;
}

function unloadScrapProcessor() {
  const machineSlots = scrapProcessorInventorySlots();
  const moved = transferFirstItem(machineSlots, activeCrewInventory(), "metal")
    || transferFirstItem(machineSlots, allStorageSlots(), "metal")
    || transferFirstItem(machineSlots, activeCrewInventory(), "patch_kit")
    || transferFirstItem(machineSlots, allStorageSlots(), "patch_kit");
  if (!moved) {
    log("No processor output ready.");
    return false;
  }
  log("Processor output transferred.");
  return true;
}

function createResearchState(existing = {}) {
  return Object.fromEntries(UPGRADE_DEFS.map((def) => {
    const previous = existing[def.id] ?? {};
    return [def.id, {
      unlocked: Boolean(previous.unlocked),
      active: Boolean(previous.active),
      progress: clamp(previous.progress ?? 0, 0, 1),
    }];
  }));
}

function createUpgradeChargeState() {
  return {
    emergencySealantFoamReady: true,
    bypassWiringReady: true,
  };
}

function researchEntry(id) {
  state.research ??= createResearchState();
  if (!state.research[id]) state.research[id] = { unlocked: false, active: false, progress: 0 };
  return state.research[id];
}

function upgradeUnlocked(id) {
  return Boolean(researchEntry(id)?.unlocked);
}

function activeResearchKey() {
  return UPGRADE_DEFS.find((def) => researchEntry(def.id).active)?.id ?? "";
}

function installedUpgrades() {
  return UPGRADE_DEFS.filter((def) => upgradeUnlocked(def.id));
}

function activeCraftingJob() {
  if (state.scrapProcessor?.active) return "scrap_processor";
  if (state.patchKitCrafter?.active) return "patch_kit";
  return "";
}

function canStartCraftingJob(jobKey) {
  const active = activeCraftingJob();
  return !active || active === jobKey;
}

function processorHasOrder(processor = state.scrapProcessor) {
  return Boolean(processor.unlimited || processor.remaining > 0);
}

function processorOrderLabel(processor = state.scrapProcessor) {
  if (processor.unlimited) return "Unlimited";
  return processor.remaining > 0 ? `${processor.remaining} metal queued` : "No order";
}

function startScrapProcessor(silent = false) {
  const processor = state.scrapProcessor;
  if (!requireSystemReady("scrap_processor", "processing scrap")) return false;
  if (!processor.powered) {
    if (!silent) log("Processor power is off.");
    return false;
  }
  if (!processorHasOrder(processor)) {
    if (!silent) log("Set a processor order first.");
    return false;
  }
  if (!canStartCraftingJob("scrap_processor")) {
    if (!silent) log("Another crafting job is active. Processor order queued.");
    return false;
  }
  const machineSlots = scrapProcessorInventorySlots();
  if (countItemInSlots(machineSlots, "scrap") <= 0) {
    if (!silent) log("Processor waiting for scrap.");
    return false;
  }
  if (!slotsHaveSpace(machineSlots, "metal")) {
    processor.outputBlocked = true;
    if (!silent) log("Processor bay has no room for metal.");
    return false;
  }
  if (processor.active) {
    processor.outputBlocked = false;
    return true;
  }
  processor.active = true;
  processor.progress = 0;
  processor.outputBlocked = false;
  sfx("processor");
  if (!silent) log("Processor cycle started.");
  return true;
}

function queueScrapProcessorOrder(amount) {
  const processor = state.scrapProcessor;
  if (!requireSystemReady("scrap_processor", "queueing scrap processing")) return false;
  if (!processor.powered) {
    log("Processor power is off.");
    return false;
  }

  if (amount === "unlimited") {
    processor.unlimited = true;
    processor.remaining = 0;
    reserveMachineInput(scrapProcessorInventorySlots(), "scrap", machineInputCapacity(scrapProcessorInventorySlots()));
    log("Processor order set: unlimited.");
  } else {
    const queued = Math.max(0, Number.parseInt(amount, 10) || 0);
    if (!queued) return false;
    processor.unlimited = false;
    processor.remaining = clamp((processor.remaining || 0) + queued, 0, 999);
    reserveMachineRecipeInputs(scrapProcessorInventorySlots(), { scrap: 1 }, processor.remaining);
    log(`Processor order queued: +${queued} metal (${processor.remaining} total).`);
  }

  processor.outputBlocked = false;
  startScrapProcessor(true);
  return true;
}

function abortScrapProcessorOrder() {
  const processor = state.scrapProcessor;
  if (!processorHasOrder(processor) && !processor.active && processor.progress <= 0) {
    log("No Processor order to abort.");
    return false;
  }
  processor.active = false;
  processor.progress = 0;
  processor.remaining = 0;
  processor.unlimited = false;
  processor.outputBlocked = false;
  sfx("inventoryClose");
  log("Processor order aborted.");
  tryStartQueuedCraftingJobs();
  return true;
}

function updateScrapProcessor(dt) {
  const processor = state.scrapProcessor;
  if (!processor.powered || !systemReadyForUse("scrap_processor")) {
    processor.active = false;
    return;
  }
  if (!processorHasOrder(processor)) {
    processor.active = false;
    processor.progress = 0;
    return;
  }
  if (!processor.active && !canStartCraftingJob("scrap_processor")) return;
  const machineSlots = scrapProcessorInventorySlots();
  if (countItemInSlots(machineSlots, "scrap") <= 0) {
    processor.active = false;
    processor.progress = 0;
    return;
  }
  if (!slotsHaveSpace(machineSlots, "metal")) {
    processor.outputBlocked = true;
    processor.active = false;
    return;
  }
  if (!processor.active) {
    processor.active = true;
    processor.progress = 0;
    sfx("processor");
  }
  processor.outputBlocked = false;
  processor.progress += dt / processorCraftDuration(processor.duration);
  if (processor.progress < 1) return;
  processor.progress = 0;
  removeItemFromSlots(machineSlots, "scrap", 1);
  const output = 1;
  addItemToSlots(machineSlots, "metal", output);
  processor.processed += output;
  if (!processor.unlimited) processor.remaining = Math.max(0, (processor.remaining || 0) - output);
  refreshResourceTotals();
  sfx("processorDone");
  addFloatingText(`+${output} metal`, cellCenter(19, 7), "#fff0a6");
  if (!processorHasOrder(processor)) {
    processor.active = false;
    log("Processor order complete.");
  } else if (countItemInSlots(machineSlots, "scrap") <= 0) {
    processor.active = false;
  }
}

function patchKitCrafterHasOrder(crafter = state.patchKitCrafter) {
  return Boolean(crafter.unlimited || crafter.remaining > 0);
}

function patchKitOrderLabel(crafter = state.patchKitCrafter) {
  if (crafter.unlimited) return "Unlimited";
  return crafter.remaining > 0 ? `${crafter.remaining} patch kits queued` : "No order";
}

function ensurePatchKitMaterial(silent = false) {
  const crafter = state.patchKitCrafter;
  if (processorMetalCount() >= PATCH_KIT_METAL_COST) {
    crafter.materialBlocked = false;
    return true;
  }
  crafter.materialBlocked = true;
  if (!silent) log("Patch Kit order waiting for reserved metal in Processor bay.");
  return false;
}

function startPatchKitCrafter(silent = false) {
  const crafter = state.patchKitCrafter;
  if (!requireSystemReady("scrap_processor", "crafting patch kits")) return false;
  if (!patchKitCrafterHasOrder(crafter)) {
    if (!silent) log("Set a Patch Kit order first.");
    return false;
  }
  if (!ensurePatchKitMaterial(silent)) return false;
  if (!canStartCraftingJob("patch_kit")) {
    if (!silent) log("Another crafting job is active. Patch Kit order queued.");
    return false;
  }
  if (crafter.active) {
    crafter.materialBlocked = false;
    crafter.outputBlocked = false;
    return true;
  }
  crafter.active = true;
  crafter.progress = 0;
  crafter.materialBlocked = false;
  sfx("craft");
  if (!silent) log("Patch Kit crafting started.");
  return true;
}

function queuePatchKitOrder(amount) {
  const crafter = state.patchKitCrafter;
  if (!requireSystemReady("scrap_processor", "queueing patch kits")) return false;

  if (amount === "unlimited") {
    crafter.unlimited = true;
    crafter.remaining = 0;
    reserveMachineInput(scrapProcessorInventorySlots(), "metal", machineInputCapacity(scrapProcessorInventorySlots()));
    log("Patch Kit order set: unlimited.");
  } else {
    const queued = Math.max(0, Number.parseInt(amount, 10) || 0);
    if (!queued) return false;
    crafter.unlimited = false;
    crafter.remaining = clamp((crafter.remaining || 0) + queued, 0, 999);
    reserveMachineRecipeInputs(scrapProcessorInventorySlots(), { metal: PATCH_KIT_METAL_COST }, crafter.remaining);
    log(`Patch Kit order queued: +${queued} (${crafter.remaining} total).`);
  }

  crafter.materialBlocked = false;
  crafter.outputBlocked = false;
  startPatchKitCrafter(true);
  return true;
}

function abortPatchKitOrder() {
  const crafter = state.patchKitCrafter;
  if (!patchKitCrafterHasOrder(crafter) && !crafter.active && crafter.progress <= 0) {
    log("No Patch Kit order to abort.");
    return false;
  }
  crafter.active = false;
  crafter.progress = 0;
  crafter.remaining = 0;
  crafter.unlimited = false;
  crafter.materialBlocked = false;
  crafter.outputBlocked = false;
  sfx("inventoryClose");
  log("Patch Kit order aborted.");
  tryStartQueuedCraftingJobs();
  return true;
}

function updatePatchKitCrafter(dt) {
  const crafter = state.patchKitCrafter;
  if (!systemReadyForUse("scrap_processor")) {
    crafter.active = false;
    return;
  }
  if (!patchKitCrafterHasOrder(crafter)) {
    crafter.active = false;
    crafter.progress = 0;
    return;
  }
  if (!ensurePatchKitMaterial(true)) {
    crafter.active = false;
    crafter.progress = 0;
    return;
  }
  if (!slotsHaveSpace(scrapProcessorInventorySlots(), "patch_kit")) {
    crafter.outputBlocked = true;
    crafter.active = false;
    crafter.progress = 0;
    return;
  }
  if (!crafter.active && !canStartCraftingJob("patch_kit")) return;
  if (!crafter.active) {
    crafter.active = true;
    crafter.progress = 0;
    sfx("craft");
  }
  crafter.materialBlocked = false;
  crafter.outputBlocked = false;
  crafter.progress += dt / processorCraftDuration(crafter.duration);
  if (crafter.progress < 1) return;
  crafter.progress = 0;
  if (!removeProcessorMetal(PATCH_KIT_METAL_COST)) {
    crafter.materialBlocked = true;
    crafter.active = false;
    return;
  }
  if (addItemToSlots(scrapProcessorInventorySlots(), "patch_kit", 1) > 0) {
    crafter.outputBlocked = true;
    crafter.active = false;
    refreshResourceTotals();
    return;
  }
  refreshResourceTotals();
  crafter.processed += 1;
  if (!crafter.unlimited) crafter.remaining = Math.max(0, (crafter.remaining || 0) - 1);
  sfx("craft");
  addFloatingText("+patch kit", cellCenter(8, 12), "#fff0a6");
  if (!patchKitCrafterHasOrder(crafter)) {
    crafter.active = false;
    log("Patch Kit order complete.");
  } else if (processorMetalCount() < PATCH_KIT_METAL_COST) {
    crafter.active = false;
    crafter.materialBlocked = true;
  }
}

function tryStartQueuedCraftingJobs() {
  if (activeCraftingJob()) return;
  if (processorHasOrder()) {
    startScrapProcessor(true);
    if (activeCraftingJob()) return;
  }
  if (patchKitCrafterHasOrder()) startPatchKitCrafter(true);
}

function slotSource(source) {
  if (source === "char") return activeCrewInventory();
  const crateMatch = source.match(/^crate(\d+)$/);
  if (crateMatch) return state.storageCrates[Number.parseInt(crateMatch[1], 10)]?.slots ?? null;
  if (source === "processor" || source === "processorIn" || source === "processorOut") return scrapProcessorInventorySlots();
  if (source === "research") return researchInventorySlots();
  return null;
}

function slotSourceLabel(source) {
  if (source === "char") return "Character Pack";
  if (source === "processor" || source === "processorIn" || source === "processorOut") return "Processor Bay";
  if (source === "research") return "Research Bay";
  const crateMatch = source.match(/^crate(\d+)$/);
  if (crateMatch) return state.storageCrates[Number.parseInt(crateMatch[1], 10)]?.name ?? "Workshop Crate";
  return "Inventory";
}

function slotAcceptsItem(source, item) {
  if (!item) return false;
  if (source === "processor" || source === "processorIn" || source === "processorOut") return item === "scrap" || item === "metal" || item === "patch_kit";
  if (source === "research") return item === "research_data";
  return Boolean(slotSource(source));
}

function slotRef(source, index) {
  return { source, index };
}

function slotFromRef(ref) {
  const slots = slotSource(ref.source);
  if (!slots) return null;
  return slots[ref.index] ?? null;
}

function transferStackBetween(fromRef, toRef) {
  const fromSlots = slotSource(fromRef.source);
  const toSlots = slotSource(toRef.source);
  if (!fromSlots || !toSlots) return false;
  if (fromRef.source === toRef.source && fromRef.index === toRef.index) return false;
  const fromSlot = fromSlots[fromRef.index];
  const toSlot = toSlots[toRef.index];
  if (!fromSlot || !toSlot || !fromSlot.item || fromSlot.amount <= 0) return false;
  if (!slotAcceptsItem(toRef.source, fromSlot.item)) {
    sfx("inventoryInvalid");
    return false;
  }

  if (toSlot.item && toSlot.item !== fromSlot.item) {
    if (!slotAcceptsItem(fromRef.source, toSlot.item)) {
      sfx("inventoryInvalid");
      return false;
    }
    const swapItem = toSlot.item;
    const swapAmount = toSlot.amount;
    toSlot.item = fromSlot.item;
    toSlot.amount = fromSlot.amount;
    fromSlot.item = swapItem;
    fromSlot.amount = swapAmount;
    refreshResourceTotals();
    playInventoryMoveSound(fromRef.source, toRef.source);
    log(`${inventoryItemLabel(toSlot.item)} swapped with ${inventoryItemLabel(fromSlot.item)}.`);
    return true;
  }

  const room = INVENTORY_MAX_STACK - (toSlot.item === fromSlot.item ? toSlot.amount : 0);
  const moved = Math.min(fromSlot.amount, Math.max(0, room));
  if (moved <= 0) {
    sfx("inventoryInvalid");
    return false;
  }
  if (!toSlot.item) toSlot.item = fromSlot.item;
  toSlot.amount += moved;
  fromSlot.amount -= moved;
  if (fromSlot.amount <= 0) {
    fromSlot.item = "";
    fromSlot.amount = 0;
  }
  refreshResourceTotals();
  playInventoryMoveSound(fromRef.source, toRef.source);
  log(`${inventoryItemLabel(toSlot.item)} moved to ${slotSourceLabel(toRef.source)}.`);
  return true;
}

function transferStackToFirstTarget(fromRef, targetSource) {
  const targetSlots = slotSource(targetSource);
  const fromSlot = slotFromRef(fromRef);
  if (!targetSlots || !fromSlot?.item) return false;
  for (let index = 0; index < targetSlots.length; index += 1) {
    const target = targetSlots[index];
    if ((target.item === fromSlot.item || !target.item) && slotAcceptsItem(targetSource, fromSlot.item)) {
      if (transferStackBetween(fromRef, slotRef(targetSource, index))) return true;
    }
  }
  return false;
}

function openDeviceTargetsForItem(item) {
  const targets = [];
  if (state.processorOpen && slotAcceptsItem("processor", item)) targets.push("processor");
  if (state.craftingOpen && slotAcceptsItem("research", item)) targets.push("research");
  return targets;
}

function flashSlotTargets(sources) {
  for (const source of sources) {
    document.querySelectorAll(`[data-slot-source="${source}"]`).forEach((element) => {
      const panel = element.closest(".device-panel, .inventory-popup");
      panel?.classList.add("target-flash");
      window.setTimeout(() => panel?.classList.remove("target-flash"), 560);
    });
  }
}

function handleInventoryDoubleClick(source, index) {
  const ref = slotRef(source, index);
  const slot = slotFromRef(ref);
  if (!slot?.item || slot.amount <= 0) return false;
  if (source === "char") {
    const targets = openDeviceTargetsForItem(slot.item);
    if (targets.length === 1) return transferStackToFirstTarget(ref, targets[0]);
    if (targets.length > 1) flashSlotTargets(targets);
    else sfx("inventoryInvalid");
    return false;
  }
  if (source === "processor" || source === "processorOut" || source === "processorIn" || source === "research" || source.startsWith("crate")) {
    return transferStackToFirstTarget(ref, "char");
  }
  return false;
}

function transferSlot(source, index) {
  const slots = slotSource(source);
  const slot = slots?.[index];
  if (!slot || !slot.item || slot.amount <= 0) return false;
  const item = slot.item;
  let moved = false;
  if (source === "char") {
    if (state.storageOpen) moved = transferFirstItem([slot], activeStorageSlots());
  } else if (source.startsWith("crate")) moved = transferFirstItem([slot], activeCrewInventory());
  else moved = transferFirstItem([slot], activeCrewInventory());
  if (moved) {
    playInventoryMoveSound(source, source === "char" ? "crate" : "char");
    log(`${inventoryItemLabel(item)} moved.`);
  } else {
    sfx("inventoryInvalid");
  }
  return moved;
}

function renderSlotGrid(slots, source) {
  return `
    <div class="slot-grid">
      ${slots.map((slot, index) => {
        const title = slot.item ? inventoryItemTooltip(slot.item) : `Empty - ${slotSourceLabel(source)} slot.`;
        const slotFrame = source === "char" ? FRAME.inventoryUi.empty : source.startsWith("crate") ? FRAME.inventoryUi.storage : FRAME.inventoryUi.device;
        return `
        <button class="inventory-slot ${slot.item ? "filled" : "empty"} ${source}" data-slot-source="${source}" data-slot-index="${index}" ${tooltipAttr(title)}>
          <span class="slot-frame" style="background-position:-${slotFrame * 30}px 0"></span>
          ${inventoryIconMarkup(slot.item, 24)}
          <span class="slot-label">${slot.item ? inventoryItemLabel(slot.item) : ""}</span>
          <strong>${slot.amount > 1 ? slot.amount : ""}</strong>
        </button>`;
      }).join("")}
    </div>`;
}

function addHitStop(duration = 0.08) {
  state.hitStopTimer = Math.max(state.hitStopTimer ?? 0, duration);
}

function addScreenShake(strength = 0.25, duration = 0.28, frequency = 84) {
  const profile = state.shakeProfile;
  if (!profile || strength > profile.strength || profile.timer <= 0) {
    state.shakeProfile = { timer: duration, duration, strength, frequency };
  } else {
    profile.timer = Math.max(profile.timer, duration);
  }
  state.shake = Math.max(state.shake, strength);
}

function addImpactRing(pos, color = "#f8fbff", radius = 1, duration = 0.45) {
  if (!state?.impactRings) return;
  state.impactRings.push({ x: pos.x, y: pos.y, color, radius, timer: duration, duration });
}

function addParticles(pos, color = "#f8fbff", count = 8, speed = 1.8, duration = 0.55, size = 0.08) {
  if (!state?.particles) return;
  for (let i = 0; i < count; i += 1) {
    const angle = randomRange(0, Math.PI * 2);
    const force = speed * randomRange(0.35, 1);
    state.particles.push({
      x: pos.x,
      y: pos.y,
      vx: Math.cos(angle) * force,
      vy: Math.sin(angle) * force,
      color,
      size: size * randomRange(0.75, 1.35),
      timer: duration * randomRange(0.65, 1.1),
      duration,
    });
  }
}

function updateGameFx(dt) {
  const profile = state.shakeProfile;
  if (profile?.timer > 0) {
    profile.timer = Math.max(0, profile.timer - dt);
    const life = profile.duration ? profile.timer / profile.duration : 0;
    state.shake = profile.strength * life * life;
  } else if (state.shake > 0) {
    state.shake = Math.max(0, state.shake - dt);
  }
  if (state.upgradePopup?.timer > 0) state.upgradePopup.timer = Math.max(0, state.upgradePopup.timer - dt);
  for (const particle of state.particles) {
    particle.timer -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.96;
    particle.vy *= 0.96;
  }
  state.particles = state.particles.filter((particle) => particle.timer > 0);
}

function processScrap() {
  return queueScrapProcessorOrder(1);
}

function craftPatchKit() {
  return queuePatchKitOrder(1);
}

function craftParts() {
  if (!requireSystemReady("crafting_table", "crafting")) return false;
  if (activeCraftingJob()) {
    log("Another crafting job is active. Finish or abort it first.");
    return false;
  }
  if (state.metal < 1) {
    log("No metal for parts.");
    return false;
  }
  if (!removeInventoryItem("metal", 1)) return false;
  addInventoryItem("parts", 2, "character");
  sfx("craft");
  showReward("+2 parts");
  log("Machine parts fabricated.");
  return true;
}

function startResearch(id) {
  const def = UPGRADE_DEF_BY_ID[id];
  if (!def) {
    log("Unknown research project.");
    return false;
  }
  if (!requireSystemReady("crafting_table", "research")) return false;
  if (activeResearchKey()) {
    log("Another research project is already active.");
    return false;
  }
  const research = researchEntry(def.id);
  if (research.unlocked) {
    log(`${def.label} is already installed.`);
    return false;
  }
  if (research.active) {
    log(`${def.label} research is already running.`);
    return false;
  }
  if (!canPayItem("research_data", def.costResearchData)) {
    log(`Research needs ${def.costResearchData} Accord Research Data.`);
    sfx("inventoryInvalid");
    return false;
  }
  if (!spendItem("research_data", def.costResearchData)) return false;
  research.active = true;
  research.progress = 0;
  sfx("craft");
  log(`Research started: ${def.label}.`);
  return true;
}

function startFireInsulationResearch() {
  return startResearch("fireInsulation");
}

function updateResearch(dt) {
  const key = activeResearchKey();
  if (!key) return;
  const def = UPGRADE_DEF_BY_ID[key];
  const research = researchEntry(key);
  if (!systemReadyForUse("crafting_table")) return;
  research.progress += dt / def.duration;
  if (research.progress < 1) return;
  research.progress = 1;
  research.active = false;
  research.unlocked = true;
  resetUpgradeCharges();
  sfx("reward");
  showReward(`${def.label} installed`);
  log(`${def.label} installed. ${def.summary}`);
}

function fireMitigationFactor() {
  return upgradeUnlocked("fireInsulation") ? 0.5 : 1;
}

function breachOxygenMultiplier() {
  return upgradeUnlocked("reinforcedBulkheads") ? 0.5 : 1;
}

function usePatchKit(carriedOnly = false) {
  const carriedPatchKits = countItemInSlots(activeCrewInventory(), "patch_kit");
  if ((carriedOnly ? carriedPatchKits : state.inventory.patchKits) <= 0) {
    log(carriedOnly ? "No carried patch kit ready." : "No patch kit ready.");
    return false;
  }
  if (carriedOnly) {
    if (!removeItemFromSlots(activeCrewInventory(), "patch_kit", 1)) return false;
    refreshResourceTotals();
  } else if (!removeInventoryItem("patch_kit", 1)) return false;
  state.hull = clamp(state.hull + 18, 0, 100);
  sfx("repair");
  showReward("+hull");
  log("Patch kit restored hull integrity.");
  return true;
}

function consumeCarriedPatchKitForBreachRepair() {
  if (countItemInSlots(activeCrewInventory(), "patch_kit") <= 0) {
    log("No carried Patch Kit ready.");
    sfx("inventoryInvalid");
    return false;
  }
  if (!removeItemFromSlots(activeCrewInventory(), "patch_kit", 1)) return false;
  refreshResourceTotals();
  return true;
}

function connectedBulkheads(roomName) {
  return bulkheads.filter((bulkhead) => bulkhead.rooms.includes(roomName));
}

function resetUpgradeCharges() {
  state.upgradeCharges ??= createUpgradeChargeState();
  state.upgradeCharges.emergencySealantFoamReady = true;
  state.upgradeCharges.bypassWiringReady = true;
}

function bypassWiringReady() {
  return Boolean(upgradeUnlocked("bypassWiring") && state.upgradeCharges?.bypassWiringReady);
}

function triggerBypassWiring(key) {
  if (!bypassWiringReady() || !state.systemHp || !(key in state.systemHp)) return false;
  const system = systems.find((entry) => entry.key === key);
  if (!system) return false;
  state.upgradeCharges.bypassWiringReady = false;
  state.systemHp[key] = 50;
  sfx("repair");
  addFloatingText("BYPASS", cellCenter(system.x, system.y), "#9dffcf");
  log(`Bypass Wiring restored ${system.label} to 50%.`);
  return true;
}

function lockConnectedBulkheadsInstant(roomName) {
  let changed = false;
  state.bulkheadClosed ??= {};
  state.bulkheadClosing ??= {};
  for (const bulkhead of connectedBulkheads(roomName)) {
    if (!bulkheadIsClosed(bulkhead) || bulkheadIsClosing(bulkhead)) changed = true;
    delete state.bulkheadClosing[bulkhead.id];
    state.bulkheadClosed[bulkhead.id] = true;
  }
  if (changed) updateRouteAfterBulkheadLock();
  return changed;
}

function showUpgradePopupAt(x, y, title, detail, duration = 5) {
  state.upgradePopup = { x, y, title, detail, timer: duration, duration };
}

function emergencySealantFoamReady() {
  return Boolean(upgradeUnlocked("emergencySealantFoam") && state.upgradeCharges?.emergencySealantFoamReady);
}

function triggerEmergencySealantFoam(kind, target) {
  if (!emergencySealantFoamReady() || !target) return false;
  const roomName = target.room || getRoomAtCell(target.x, target.y);
  if (!roomName) return false;
  state.upgradeCharges.emergencySealantFoamReady = false;
  const locked = lockConnectedBulkheadsInstant(roomName);
  const x = target.x ?? Math.floor(state.player.x);
  const y = target.y ?? Math.floor(state.player.y);

  if (kind === "breach" && state.breach) {
    showUpgradePopupAt(x, y, "SEALANT FOAM", "breach sealed", 5);
    finishBreachWeakSealImmediate(`Emergency Sealant Foam sealed the breach in ${roomName}. Weak seal remains.`);
  } else {
    showUpgradePopupAt(x, y, "SEALANT FOAM", locked ? "bulkheads locked" : "room already locked", 5);
    addFloatingText("FOAM LOCKDOWN", cellCenter(x, y), "#9dffcf");
    log(`Emergency Sealant Foam locked bulkheads around ${roomName}.`);
    sfx("bulkheadClose");
  }
  return true;
}

function isolateBreachRoom() {
  if (!state.breach) {
    log("No breach to isolate.");
    return false;
  }
  let changed = false;
  for (const bulkhead of connectedBulkheads(state.breach.room)) {
    if (!bulkheadIsClosed(bulkhead) && !bulkheadIsClosing(bulkhead)) {
      startBulkheadClosing(bulkhead, true);
      changed = true;
    }
  }
  if (changed) sfx("bulkheadClose");
  addFloatingText("ISOLATED", cellCenter(state.breach.x, state.breach.y), "#9ad6ff");
  log(changed ? `${state.breach.room} isolation bulkheads closing.` : `${state.breach.room} already isolated.`);
  return true;
}

function routeToBreachSeal() {
  if (!state.breach) {
    log("No breach to seal.");
    return false;
  }
  const breachCell = { x: state.breach.x, y: state.breach.y };
  if (state.player.distance(cellCenter(breachCell.x, breachCell.y)) < 1.25) {
    interact();
    return true;
  }
  const routed = setPathToCell(breachCell, "interact");
  if (!routed) log(`No route to ${state.breach.room}. Check bulkheads.`);
  return routed;
}

function setAllBulkheads(closed) {
  for (const bulkhead of bulkheads) {
    if (closed) {
      if (!bulkheadIsClosed(bulkhead) && !bulkheadIsClosing(bulkhead)) startBulkheadClosing(bulkhead, true);
    } else {
      openBulkhead(bulkhead, true);
    }
  }
  sfx(closed ? "bulkheadClose" : "bulkheadOpen");
  log(closed ? "All bulkheads closing." : "All bulkheads opened.");
  return true;
}

function fireKey(fire) {
  return cellKey(fire.x, fire.y);
}

function fireAtCell(x, y) {
  return state.fires.find((fire) => fire.x === x && fire.y === y) ?? null;
}

function fireByKey(key) {
  return state.fires.find((fire) => fireKey(fire) === key) ?? null;
}

function roomHasFire(roomName) {
  const normalizedRoom = normalizeRoomName(roomName);
  return Boolean(normalizedRoom && state.fires.some((fire) => fire.room === normalizedRoom));
}

function shieldAtFireThreshold() {
  return state.shield <= LOW_SHIELD_FIRE_THRESHOLD;
}

function spawnFire(roomName = "", preferredCell = null, { drill = false } = {}) {
  const normalizedRoom = normalizeRoomName(roomName);
  const preferredRoom = preferredCell ? getRoomAtCell(preferredCell.x, preferredCell.y) : "";
  const usePreferred = preferredCell
    && isWalkableCell(preferredCell.x, preferredCell.y)
    && (!normalizedRoom || preferredRoom === normalizedRoom);
  const cell = usePreferred
    ? { x: preferredCell.x, y: preferredCell.y, room: preferredRoom }
    : chooseWalkableCell((candidate) => !normalizedRoom || candidate.room === normalizedRoom);
  if (!cell) return null;
  if (state.fires.some((fire) => fire.x === cell.x && fire.y === cell.y)) return null;
  const fire = { x: cell.x, y: cell.y, room: cell.room, timer: 0, intensity: 1, beingExtinguished: false, drill };
  state.fires.push(fire);
  sfx("fire");
  addImpactRing(cellCenter(cell.x, cell.y), "#ff9b55", 0.85, 0.55);
  addParticles(cellCenter(cell.x, cell.y), "#ff9b55", 14, 1.1, 0.82, 0.07);
  addFloatingText("FIRE", cellCenter(cell.x, cell.y), "#ff9b55");
  log(drill ? "Fire drill on the Bridge." : `Fire in ${cell.room || "ship"}.`);
  if (!drill) triggerEmergencySealantFoam("fire", fire);
  return fire;
}

function firstRunDrillFire() {
  return state.fires.find((fire) => fire.drill);
}

function currentShipDrill() {
  return SHIP_DRILLS[state.shipDrillIndex];
}

function advanceShipDrill(id) {
  if (state.paused || currentShipDrill()?.id !== id) return;
  const next = SHIP_DRILLS[++state.shipDrillIndex];
  if (next.id === "oxygen") damageSystem("life_support", 100);
  if (next.id === "heal") currentCrewStatus().hp = Math.max(1, currentCrewStatus().hp - 18);
  if (next.id === "research") addInventoryItem("research_data", 5, "storage");
  if (next.id === "breach") spawnBreach("Weapons", "hole", { drill: true });
  log(`Practice: ${next.title}.`);
  invalidateHud();
}

function leaveShipDrill() {
  // Keep the route the player saw, but never carry practice loot, damage or boosts into it.
  const { galaxy, galaxyDebugFlyEverywhere, selectedCrew, popupPositions } = state;
  resetGame({ galaxy, selectedCrew });
  Object.assign(state, { galaxyDebugFlyEverywhere, popupPositions });
  beginRun({ skipDrill: true });
  invalidateHud();
}

function shipDrillHint(lesson) {
  if (lesson.id === "heal" && !medDeviceHasPower()) return "Route +1 to Medbay at the Pilot Console, then return to the Med Device.";
  return lesson.hint;
}

function shipDrillTarget(lesson) {
  if (lesson.id === "fire") return firstRunDrillFire();
  if (lesson.id === "breach") return state.breach;
  if (lesson.id === "heal" && !medDeviceHasPower()) return systemByKey("pilot");
  return lesson.target ? systemByKey(lesson.target) : null;
}

function trySpawnFireBeforeBreach(roomName) {
  const normalizedRoom = normalizeRoomName(roomName);
  if (!shieldAtFireThreshold() || !normalizedRoom || roomHasFire(normalizedRoom)) return false;
  const fire = spawnFire(normalizedRoom);
  if (!fire) return false;
  addFloatingText("BREACH WARN", cellCenter(fire.x, fire.y), "#ffcf8a");
  log(`Low shields: fire broke out in ${fire.room} before a hull breach formed.`);
  return true;
}

function fireSpreadCandidates(fire) {
  const fireRoom = fire.room || getRoomAtCell(fire.x, fire.y);
  const dirs = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];
  const candidates = dirs
    .map((dir) => {
      const x = fire.x + dir.x;
      const y = fire.y + dir.y;
      return { x, y, room: getRoomAtCell(x, y) };
    })
    .filter((cell) => cell.room && isWalkableCell(cell.x, cell.y) && !fireAtCell(cell.x, cell.y));
  const sameRoom = candidates.filter((cell) => cell.room === fireRoom);
  return sameRoom.length ? sameRoom : candidates;
}

function spreadFire(fire) {
  fire.timer = 0;
  const candidates = fireSpreadCandidates(fire);
  if (!candidates.length) return false;
  const cell = candidates[Math.floor(Math.random() * candidates.length)];
  const newFire = spawnFire(cell.room, cell);
  if (!newFire) return false;
  addFloatingText("FIRE SPREADING", cellCenter(newFire.x, newFire.y), "#ff9b55");
  return true;
}

function isNearFire(fire, range = FIRE_INTERACT_RANGE) {
  return Boolean(fire && state.player.distance(cellCenter(fire.x, fire.y)) < range);
}

function nearestFire(range = FIRE_INTERACT_RANGE) {
  let best = null;
  let bestDistance = range;
  for (const fire of state.fires) {
    const distance = state.player.distance(cellCenter(fire.x, fire.y));
    if (distance < bestDistance) {
      best = fire;
      bestDistance = distance;
    }
  }
  return best;
}

function extinguishFire(fire) {
  if (!fire) return false;
  const key = fireKey(fire);
  state.fires = state.fires.filter((entry) => fireKey(entry) !== key);
  sfx("fireOut");
  addImpactRing(cellCenter(fire.x, fire.y), "#8fd9ff", 0.72, 0.42);
  addFloatingText("FIRE OUT", cellCenter(fire.x, fire.y), "#8fd9ff");
  log(`Fire extinguished in ${fire.room || "ship"}.`);
  return true;
}

function startFireExtinguishTask(fire = nearestFire()) {
  if (!fire || !isNearFire(fire)) return false;
  if (state.task) {
    log("Finish the current task first.");
    return false;
  }
  fire.beingExtinguished = true;
  state.task = {
    type: "fire",
    label: "Extinguishing fire",
    timer: FIRE_EXTINGUISH_DURATION,
    duration: FIRE_EXTINGUISH_DURATION,
    fireKey: fireKey(fire),
  };
  sfx("taskStarted");
  log("Extinguishing fire.");
  return true;
}

function startMachineRepairTask(system) {
  if (!system) return false;
  if (!systemNeedsRepair(system.key)) {
    log(`${system.label} already stable.`);
    return false;
  }
  if (state.task) {
    log("Finish the current task first.");
    return false;
  }
  state.task = {
    type: "system_repair",
    label: `Repair ${system.label}`,
    timer: MACHINE_REPAIR_DURATION,
    duration: MACHINE_REPAIR_DURATION,
    systemKey: system.key,
  };
  sfx("taskStarted");
  log(`Repairing ${system.label}.`);
  return true;
}

function updateDirector(dt) {
  if (state.outcome) return;
  state.runTime += dt;
  // Godot parity: hazards and fights come from route choices, enemy actions, or debug scenarios.
}

function enemyTypeDefinition(type = "corsair_raider") {
  if (typeof type === "boolean") return type ? enemyTypeDefs.breach_cutter : enemyTypeDefs.corsair_raider;
  return enemyTypeDefs[type] ?? enemyTypeDefs.corsair_raider;
}

function enemySnapshot(enemy = state.enemy) {
  if (!enemy) return null;
  return {
    type: enemy.type,
    label: enemy.label,
    hull: enemy.hull,
    maxHull: enemy.maxHull,
    heavy: enemy.heavy,
  };
}

function startCombat(enemyType = "corsair_raider") {
  state.galaxyShop = null;
  state.galaxyEvent = null;
  markPopupClosed("galaxy_shop");
  markPopupClosed("galaxy_event");
  markPopupClosed("galaxy");
  if (state.enemy) return;
  resetUpgradeCharges();
  const type = enemyTypeDefinition(enemyType);
  saveCurrentMusicPosition();
  state.galaxyOpen = false;
  state.galaxyDestinationId = "";
  markPopupClosed("galaxy");
  state.enemy = {
    type: Object.entries(enemyTypeDefs).find(([, entry]) => entry === type)?.[0] ?? "corsair_raider",
    label: type.label,
    scannerLabel: type.scannerLabel,
    frame: type.frame,
    heavy: Boolean(type.heavyImpact || type.boss),
    boss: Boolean(type.boss),
    breachWarning: Boolean(type.breachWarning),
    breachChance: type.breachChance ?? 0,
    damage: type.damage,
    reward: type.reward,
    researchReward: type.researchReward ?? 1,
    hull: type.hull,
    maxHull: type.hull,
    fireTimer: type.fireTimer,
    fireDelay: type.fireTimer,
    volley: 0,
  };
  state.autoFireDelayTimer = 0;
  state.heavyBreachWarningTimer = 0;
  state.heavyBreachWarningDuration = 0;
  state.heavyBreachWarningSystem = "";
  updateMusicAsset();
  sfx("warningIncomingEnemy");
  log(type.log);
}

function damageRandomSystemInRoom(roomName, amount) {
  const candidates = systems.filter((system) => system.room === roomName && !systemDamageImmune(system.key) && systemHealth(system.key) > 0);
  if (!candidates.length) return null;
  const system = candidates[Math.floor(Math.random() * candidates.length)];
  damageSystem(system.key, amount);
  addFloatingText("DAMAGED", cellCenter(system.x, system.y), "#ff9b75");
  return system;
}

function applyEnemyHit(damage, heavy = false) {
  const targetRoom = chooseWalkableCell((cell) => cell.room).room;
  const shieldEfficiency = systemHealth("shields") / 100;
  const shieldDamage = damage * (0.8 + (1 - shieldEfficiency) * 0.45);
  if (state.shield > 0) {
    state.shield = clamp(state.shield - shieldDamage, 0, SHIELD_MAX);
    state.shieldHitFlash = 0.42;
    sfx("shield");
    addImpactRing(state.player, "#8fd9ff", 1.35, 0.45);
    addParticles(state.player, "#8fd9ff", 12, 1.7, 0.5, 0.065);
    addScreenShake(0.18, 0.22, 92);
    addHitStop(0.045);
    addFloatingText("SHIELD", state.player, "#8fd9ff");
  } else {
    state.hull = clamp(state.hull - damage, 0, 100);
    state.hullHitFlash = 0.48;
    sfx("hullHit");
    addImpactRing(state.player, "#ff8a6a", 1.45, 0.55);
    addParticles(state.player, "#ff8a6a", heavy ? 22 : 16, 2.4, 0.75, 0.075);
    addScreenShake(heavy ? 0.48 : 0.34, heavy ? 0.44 : 0.34, 105);
    addHitStop(0.07);
    const damagedSystem = damageRandomSystemInRoom(targetRoom, heavy ? 18 : 10);
    injureCrew(undefined, heavy ? 16 : 9);
    addFloatingText("HIT", state.player, "#ff8a6a");
    return damagedSystem ?? systems.find((system) => system.room === targetRoom) ?? null;
  }
  addScreenShake(0.28, 0.26, 96);
  log(`Enemy fire hit ${targetRoom}.`);
  return systems.find((system) => system.room === targetRoom) ?? null;
}

function queueHeavyEnemyBreachWarning(systemKey) {
  if (!state.enemy?.heavy) return false;
  if (state.breach || state.heavyBreachWarningTimer > 0) return false;
  const system = systems.find((entry) => entry.key === systemKey);
  if (!system) return false;
  if (trySpawnFireBeforeBreach(system.room)) return false;
  state.heavyBreachWarningSystem = systemKey;
  state.heavyBreachWarningDuration = HEAVY_BREACH_WARNING_DURATION;
  state.heavyBreachWarningTimer = HEAVY_BREACH_WARNING_DURATION;
  sfx("critical");
  addScreenShake(0.18, 0.3, 90);
  addFloatingText("BREACH WARNING", cellCenter(system.x, system.y), "#ff6852");
  log(`${state.enemy.label ?? "Enemy"} lining up a breaching shot near ${system.label}.`);
  return true;
}

function createHeavyEnemyBreachNearSystem(systemKey) {
  if (state.breach) return false;
  const system = systems.find((entry) => entry.key === systemKey);
  if (!system) return false;
  if (trySpawnFireBeforeBreach(system.room)) return false;
  return spawnBreach(system.room);
}

function resolveHeavyEnemyBreachWarning() {
  const systemKey = state.heavyBreachWarningSystem;
  state.heavyBreachWarningSystem = "";
  state.heavyBreachWarningDuration = 0;
  if (!systemKey || !state.enemy?.heavy) return false;
  return createHeavyEnemyBreachNearSystem(systemKey);
}

function breachSeverityFrame(severity) {
  return clamp(BREACH_SEVERITIES.indexOf(severity), 0, 2);
}

function breachAlignmentMultiplier(severity) {
  if (severity === "crack") return 1.32;
  if (severity === "rupture") return 0.68;
  return 1;
}

function breachWeldMultiplier(severity) {
  if (severity === "crack") return 1.2;
  if (severity === "rupture") return 0.76;
  return 1;
}

function baseBreachLeakRate(severity) {
  if (severity === "crack") return 3.2;
  if (severity === "rupture") return 10.8;
  return 5.5;
}

function breachLeakRate(breach) {
  if (!breach) return 0;
  if (breach.finalChoice || breach.weld >= 100) return 0;
  let rate = baseBreachLeakRate(breach.severity ?? "hole");
  if (!breach.patched && !breach.sealed) rate *= OPEN_BREACH_LEAK_MULTIPLIER;
  if (breach.patched || breach.sealed) rate *= 0.18;
  if (breach.clamps > 0) rate *= Math.max(0.35, 1 - breach.clamps * 0.15);
  return rate;
}

function currentCrew() {
  return crewRoles[state.selectedCrew];
}

function currentCrewStatus() {
  return state.crewStatus[state.selectedCrew];
}

function crewRoleForKey(key) {
  return crewRoles.find((role) => role.key === key);
}

function crewMaxHp(crew) {
  return crew?.maxHp ?? crewRoleForKey(crew?.key)?.maxHp ?? 100;
}

function livingCrewStatus(key) {
  return state.crewStatus.find((crew) => crew.key === key && crew.hp > 0);
}

function livingCrewCount() {
  return state.crewStatus.filter((crew) => crew.hp > 0).length;
}

function activeCrewHasRole(roleKey) {
  return currentCrew()?.key === roleKey && currentCrewStatus()?.hp > 0;
}

function firstDownCrewIndex() {
  if (currentCrewStatus()?.hp <= 0) return state.selectedCrew;
  return state.crewStatus.findIndex((crew) => crew.hp <= 0);
}

function hasActiveQuartermaster() {
  return activeCrewHasRole("quartermaster");
}

function lootAmount(base, item = "scrap") {
  const quartermasterMultiplier = hasActiveQuartermaster() ? 2 : 1;
  const salvageEyeMultiplier = upgradeUnlocked("salvageEye") && SALVAGE_EYE_LOOT_ITEMS.has(item) ? 1.25 : 1;
  return Math.max(0, Math.ceil(base * quartermasterMultiplier * salvageEyeMultiplier));
}

function processorCraftDuration(baseDuration) {
  return 1;
}

function injureCrew(index = Math.floor(Math.random() * state.crewStatus.length), amount = 8) {
  const crew = state.crewStatus[index];
  if (!crew || crew.hp <= 0 || amount <= 0) return false;
  crew.maxHp = crewMaxHp(crew);
  const previousHp = crew.hp;
  crew.hp = clamp(crew.hp - amount, 0, crew.maxHp);
  if (crew.hp >= previousHp) return false;
  state.crewHitFlash = Math.max(state.crewHitFlash ?? 0, 0.42);
  sfx("crewHit");
  addParticles(state.player, "#ff8a6a", 6, 1.2, 0.45, 0.055);
  log(`${crewRoles[index].name} injured.`);
  selectLivingCrewIfNeeded();
  return true;
}

function healCrew(amount = 10) {
  for (const crew of state.crewStatus) {
    if (crew.hp <= 0) continue;
    crew.maxHp = crewMaxHp(crew);
    crew.hp = clamp(crew.hp + amount, 0, crew.maxHp);
  }
  return true;
}

function crewNeedsOxygen(crew) {
  return crew?.key !== "doctor";
}

function crewCanSurviveNoOxygen() {
  return state.crewStatus.some((crew) => crew.hp > 0 && !crewNeedsOxygen(crew));
}

function selectLivingCrewIfNeeded() {
  if (currentCrewStatus()?.hp > 0) return true;
  const replacement = state.crewStatus.findIndex((entry) => entry.hp > 0);
  if (replacement >= 0) {
    state.selectedCrew = replacement;
    return true;
  }
  return false;
}

function applyDoctorPassiveHealing(dt) {
  if (!activeCrewHasRole("doctor")) return;
  const activeCrew = currentCrewStatus();
  const activeCrewIsSuffocating = activeCrew && crewNeedsOxygen(activeCrew) && roomOxygenDamageRate(currentRoomOxygen()) > 0;
  for (const crew of state.crewStatus) {
    if (crew.hp <= 0) continue;
    if (crew === activeCrew && activeCrewIsSuffocating) continue;
    crew.maxHp = crewMaxHp(crew);
    const rate = crew.key === "doctor" ? crew.maxHp / 60 : crew.maxHp / 120;
    crew.hp = clamp(crew.hp + dt * rate, 0, crew.maxHp);
  }
}

function currentRoomOxygen() {
  const cell = currentPlayerCell();
  const roomName = getRoomAtCell(cell.x, cell.y);
  return roomName ? getRoomState(roomName).oxygen : 100;
}

function roomOxygenDamageRate(oxygen) {
  if (oxygen <= 0) return ROOM_OXYGEN_ZERO_DAMAGE_RATE;
  if (oxygen < ROOM_OXYGEN_FAST_DAMAGE_THRESHOLD) {
    const severity = 1 - oxygen / ROOM_OXYGEN_FAST_DAMAGE_THRESHOLD;
    return ROOM_OXYGEN_FAST_DAMAGE_RATE + severity * (ROOM_OXYGEN_ZERO_DAMAGE_RATE - ROOM_OXYGEN_FAST_DAMAGE_RATE);
  }
  if (oxygen < ROOM_OXYGEN_SLOW_DAMAGE_THRESHOLD) {
    const severity = 1 - (oxygen - ROOM_OXYGEN_FAST_DAMAGE_THRESHOLD) / (ROOM_OXYGEN_SLOW_DAMAGE_THRESHOLD - ROOM_OXYGEN_FAST_DAMAGE_THRESHOLD);
    return ROOM_OXYGEN_SLOW_DAMAGE_RATE + severity * (ROOM_OXYGEN_FAST_DAMAGE_RATE - ROOM_OXYGEN_SLOW_DAMAGE_RATE);
  }
  return 0;
}

function applyActiveCrewRoomOxygenDamage(dt) {
  const crew = currentCrewStatus();
  if (crew.hp <= 0) return;
  if (!crewNeedsOxygen(crew)) return;
  const oxygen = currentRoomOxygen();
  const damageRate = roomOxygenDamageRate(oxygen);
  if (damageRate <= 0) return;
  crew.maxHp = crewMaxHp(crew);
  crew.hp = clamp(crew.hp - dt * crew.maxHp * damageRate, 0, crew.maxHp);
}

function updateOxygenTunnelTimer(dt) {
  const crew = currentCrewStatus();
  if (!crew || crew.hp <= 0 || !crewNeedsOxygen(crew)) {
    state.oxygenTunnelTimer = 0;
    state.oxygenTunnelCrew = "";
    return;
  }
  if (state.oxygenTunnelCrew !== crew.key) {
    state.oxygenTunnelTimer = 0;
    state.oxygenTunnelCrew = crew.key;
  }
  const damageRate = roomOxygenDamageRate(currentRoomOxygen());
  if (damageRate <= 0) {
    state.oxygenTunnelTimer = Math.max(0, state.oxygenTunnelTimer - dt * 4);
    return;
  }
  const rampSpeed = clamp(damageRate / ROOM_OXYGEN_ZERO_DAMAGE_RATE, 0.08, 1);
  state.oxygenTunnelTimer = Math.min(OXYGEN_TUNNEL_RAMP_DURATION, state.oxygenTunnelTimer + dt * rampSpeed);
}

function updateCrew(dt) {
  for (const crew of state.crewStatus) {
    crew.maxHp = crewMaxHp(crew);
    crew.hp = clamp(crew.hp, 0, crew.maxHp);
  }
  applyDoctorPassiveHealing(dt);
  applyActiveCrewRoomOxygenDamage(dt);
  updateOxygenTunnelTimer(dt);
  selectLivingCrewIfNeeded();
}

function medDeviceSystem() {
  return systems.find((system) => system.key === "medbay");
}

function medDeviceHasPower() {
  return systemReadyForUse("medbay") && effectivePowerLevel("medbay") > 0;
}

function logMedDeviceNeed(cooldown = 4) {
  if ((state.medbayReviveNoticeCooldown ?? 0) > 0) return;
  log("Crew down. Med Device needs power.");
  state.medbayReviveNoticeCooldown = cooldown;
}

function reviveCrewAtMedDevice(index) {
  const crew = state.crewStatus[index];
  const role = crewRoles[index];
  const medDevice = medDeviceSystem();
  if (!crew || crew.hp > 0 || !role || !medDevice) return false;
  const hadLivingCrew = livingCrewCount() > 0;
  crew.maxHp = crewMaxHp(crew);
  crew.hp = Math.ceil(crew.maxHp * MED_DEVICE_REVIVE_FRACTION);
  addFloatingText("REVIVED", cellCenter(medDevice.x, medDevice.y), "#78f2e1");
  sfx("repair");
  log(`${role.name} revived at Med Device.`);
  if (!hadLivingCrew || index === state.selectedCrew) {
    state.selectedCrew = index;
    state.player = cellCenter(medDevice.x, medDevice.y);
    state.playerVelocity = vec2();
    clearMoveRoute();
  }
  return true;
}

function updateMedDeviceRevive(dt) {
  state.medbayReviveNoticeCooldown = Math.max(0, (state.medbayReviveNoticeCooldown ?? 0) - dt);
  const downIndex = firstDownCrewIndex();
  if (downIndex < 0 || state.hull <= 0) {
    state.medbayReviveTimer = 0;
    return;
  }
  if (!medDeviceHasPower()) {
    state.medbayReviveTimer = 0;
    logMedDeviceNeed();
    return;
  }
  if ((state.medbayReviveTimer ?? 0) <= 0) log("Med Device reviving crew.");
  state.medbayReviveTimer = (state.medbayReviveTimer ?? 0) + dt;
  if (state.medbayReviveTimer < MED_DEVICE_REVIVE_DELAY) return;
  state.medbayReviveTimer = 0;
  reviveCrewAtMedDevice(downIndex);
}

function powerUsed() {
  return POWER_SYSTEM_KEYS.reduce((sum, key) => sum + (state.power[key] ?? 0), 0);
}

function queuedPowerTransfers() {
  return [
    state.powerTransferActive,
    ...(state.powerTransferQueue ?? []),
  ].filter(Boolean);
}

function projectedPowerLevel(key) {
  const pending = queuedPowerTransfers()
    .filter((transfer) => transfer.key === key)
    .reduce((sum, transfer) => sum + transfer.delta, 0);
  return clamp((state.power[key] ?? 0) + pending, 0, reactorOutput());
}

function projectedPowerUsed() {
  return POWER_SYSTEM_KEYS.reduce((sum, key) => sum + projectedPowerLevel(key), 0);
}

function powerTransferDurationForCrew(crewKey = currentCrew().key) {
  const baseDuration = crewKey === "pilot" ? PILOT_POWER_TRANSFER_DURATION : POWER_TRANSFER_DURATION;
  if (state.enemy) return baseDuration;
  return Math.max(PEACE_POWER_TRANSFER_MIN_DURATION, baseDuration / PEACE_RECHARGE_MULTIPLIER);
}

function powerTransferLabel(transfer) {
  return `${POWER_SYSTEM_LABELS[transfer.key] ?? transfer.key} ${transfer.delta > 0 ? "+1" : "-1"}`;
}

function powerTransferSystemLabel(transfer) {
  return POWER_SYSTEM_LABELS[transfer.key] ?? transfer.key;
}

function recordPowerTransferPopup(transfer) {
  if (!transfer || !POWER_SYSTEM_KEYS.includes(transfer.key) || !transfer.delta) return;
  state.powerTransferPopup ??= { timer: 0, entries: [] };
  if (state.powerTransferPopup.timer <= 0) state.powerTransferPopup.entries = [];
  const entries = state.powerTransferPopup.entries ?? [];
  const existing = entries.find((entry) => entry.key === transfer.key);
  if (existing) existing.delta += transfer.delta;
  else entries.push({ key: transfer.key, delta: transfer.delta });
  state.powerTransferPopup.entries = entries.filter((entry) => entry.delta !== 0);
  state.powerTransferPopup.timer = POWER_TRANSFER_POPUP_DURATION;
}

function powerTransferPopupDetail() {
  const entries = state.powerTransferPopup?.entries ?? [];
  return entries
    .filter((entry) => entry.delta !== 0)
    .sort((a, b) => Math.sign(b.delta) - Math.sign(a.delta) || POWER_SYSTEM_KEYS.indexOf(a.key) - POWER_SYSTEM_KEYS.indexOf(b.key))
    .map((entry) => `${POWER_SYSTEM_LABELS[entry.key] ?? entry.key} ${entry.delta > 0 ? "+" : ""}${entry.delta}`)
    .join(" | ");
}

function powerTransferTotalRemainingTime() {
  const activeTime = state.powerTransferActive ? Math.max(0, state.powerTransferActive.timer ?? 0) : 0;
  const queuedTime = (state.powerTransferQueue ?? [])
    .reduce((sum, transfer) => sum + Math.max(0, transfer.timer ?? transfer.duration ?? 0), 0);
  return activeTime + queuedTime;
}

function powerTransferProgress(transfer) {
  if (!transfer) return 0;
  const duration = Math.max(0.001, transfer.duration ?? 0);
  return clamp((duration - Math.max(0, transfer.timer ?? duration)) / duration, 0, 1);
}

function activeReactorBoostBonus() {
  return state.reactorBoostTimer > 0 && systemReadyForUse("reactor") ? Math.max(1, state.reactorBoostBonus) : 0;
}

function activeShieldBoostBonus() {
  return state.shieldBoostTimer > 0 && systemReadyForUse("shields") ? Math.max(1, state.shieldBoostBonus) : 0;
}

function activeEngineBoostBonus() {
  return state.engineBoostTimer > 0 && systemReadyForUse("engines") ? Math.max(1, state.engineBoostBonus) : 0;
}

function activeEngineDodgeBonus() {
  return state.engineBoostTimer > 0 && systemReadyForUse("engines") ? 0.16 : 0;
}

function activeEvasiveDodgeBonus() {
  return state.power.evasiveTimer > 0 && systemReadyForUse("pilot") && systemReadyForUse("engines") ? Math.max(0, state.power.evasiveDodgeBonus || 0) : 0;
}

function evasivePatternDodgeBonus() {
  if (!upgradeUnlocked("evasivePattern")) return 0;
  const pilotConsoleBonus = currentCrew().key === "pilot" && currentCrewStatus()?.hp > 0 && distanceToSystem("pilot") <= 1.25 ? 0.15 : 0;
  return 0.1 + pilotConsoleBonus;
}

function combatDodgeChance() {
  const baseDodge = (currentCrew().key === "pilot" ? 0.23 : 0.1) + effectivePowerLevel("engines") * 0.055 + activeEngineDodgeBonus();
  return clamp(baseDodge * (1 + activeEvasiveDodgeBonus()) + evasivePatternDodgeBonus(), 0, 0.85);
}

function baseReactorOutput() {
  const reactorHp = systemHealth("reactor");
  if (reactorHp <= 0) return 0;
  let output = 4 + Math.floor((reactorHp / 100) * 2);
  const reactor = systems.find((system) => system.key === "reactor");
  if (reactor && currentCrew().key === "engineer" && state.player.distance(cellCenter(reactor.x, reactor.y)) <= 1.25) output += 1;
  return output;
}

function reactorOutput() {
  return baseReactorOutput() + activeReactorBoostBonus();
}

function powerLevel(key) {
  const base = state.power?.[key] ?? 0;
  if (key === "shields") return base + activeShieldBoostBonus();
  if (key === "engines") return base + activeEngineBoostBonus();
  return base;
}

function powerSystemKey(key) {
  if (key === "lifeSupport") return "life_support";
  return key;
}

function effectivePowerLevel(key) {
  const systemKey = powerSystemKey(key);
  return systemHealth(systemKey) > 0 ? powerLevel(key) : 0;
}

function powerEffect(key) {
  if (systemHealth(powerSystemKey(key)) <= 0) return 0;
  const level = effectivePowerLevel(key);
  return level <= 0 ? 0.18 : 0.55 + level * 0.28;
}

function adjustPower(key, delta) {
  if (!["shields", "weapons", "engines", "lifeSupport", "medbay"].includes(key)) return false;
  if (!requireSystemReady("pilot", "power control")) return false;
  const current = state.power[key];
  const output = reactorOutput();
  if (delta > 0 && powerUsed() >= output) {
    log("Reactor output is fully allocated.");
    invalidateHud();
    return false;
  }
  const next = clamp(current + delta, 0, output);
  if (next === current) return false;
  state.power[key] = next;
  recordPowerTransferPopup({ key, delta: next - current });
  log(`Power ${key}: ${next}.`);
  invalidateHud();
  return true;
}

function startNextPowerTransfer() {
  if (state.powerTransferActive || !(state.powerTransferQueue?.length)) return false;
  state.powerTransferActive = state.powerTransferQueue.shift();
  state.powerTransferActive.timer = state.powerTransferActive.duration;
  invalidateHud();
  return true;
}

function applyPowerTransfer(transfer) {
  if (!transfer || !POWER_SYSTEM_KEYS.includes(transfer.key)) return false;
  if (!requireSystemReady("pilot", "switching power")) return false;
  const current = state.power[transfer.key] ?? 0;
  if (transfer.delta > 0 && powerUsed() >= reactorOutput()) {
    log(`Power switch skipped: no spare reactor output for ${POWER_SYSTEM_LABELS[transfer.key]}.`);
    return false;
  }
  if (transfer.delta < 0 && current <= 0) {
    log(`Power switch skipped: ${POWER_SYSTEM_LABELS[transfer.key]} is already at 0.`);
    return false;
  }
  const next = clamp(current + transfer.delta, 0, reactorOutput());
  if (next === current) return false;
  state.power[transfer.key] = next;
  recordPowerTransferPopup({ key: transfer.key, delta: next - current });
  sfx("upgrade");
  log(`Power ${POWER_SYSTEM_LABELS[transfer.key]}: ${next}.`);
  return true;
}

function updatePowerTransfers(dt) {
  state.powerTransferQueue ??= [];
  if (!state.powerTransferActive) startNextPowerTransfer();
  if (!state.powerTransferActive) return;
  state.powerTransferActive.timer -= dt;
  if (state.powerTransferActive.timer > 0) return;
  const transfer = state.powerTransferActive;
  state.powerTransferActive = null;
  applyPowerTransfer(transfer);
  startNextPowerTransfer();
  invalidateHud();
}

function queuePowerTransfer(key, delta) {
  if (!POWER_SYSTEM_KEYS.includes(key)) return false;
  if (!requireSystemReady("pilot", "power control")) return false;
  const direction = delta > 0 ? 1 : -1;
  const projected = projectedPowerLevel(key);
  const output = reactorOutput();
  if (direction > 0 && (projectedPowerUsed() >= output || projected >= output)) {
    log("Reactor output is fully allocated.");
    invalidateHud();
    return false;
  }
  if (direction < 0 && projected <= 0) return false;
  const crew = currentCrew();
  const duration = powerTransferDurationForCrew(crew.key);
  state.powerTransferQueue ??= [];
  state.powerTransferQueue.push({
    key,
    delta: direction,
    duration,
    timer: duration,
    crew: crew.key,
  });
  log(`Power switch queued: ${POWER_SYSTEM_LABELS[key]} ${direction > 0 ? "+1" : "-1"} (${duration}s).`);
  startNextPowerTransfer();
  invalidateHud();
  return true;
}

function openPilotPowerMenu(force = false) {
  if (!force && distanceToSystem("pilot") > 1.25) {
    log("Move closer to the Pilot Console.");
    return false;
  }
  if (!requireSystemReady("pilot", "opening power control")) return false;
  state.powerOpen = true;
  markPopupOpened("power");
  sfx("map");
  log("Pilot power menu opened.");
  return true;
}

function closePilotPowerMenu(cancelEvasive = false, quiet = false) {
  const wasOpen = state.powerOpen;
  state.powerOpen = false;
  if (wasOpen) markPopupClosed("power");
  if (cancelEvasive) {
    state.power.evasiveTimer = 0;
    state.power.evasiveDodgeBonus = 0;
  }
  if (cancelEvasive && state.task?.type === "evasive") {
    state.task = null;
    sfx("taskCancelled");
  }
  if (!quiet) log("Pilot power menu closed.");
  return true;
}

function triggerEvasiveManeuver() {
  if (!state.powerOpen) {
    log("Open the Pilot Console power menu first.");
    return false;
  }
  if (state.task) {
    log("Finish the current task first.");
    return false;
  }
  if (!requireSystemReady("pilot", "evasive maneuvers")) return false;
  if (!requireSystemReady("engines", "evasive maneuvers")) return false;
  if (powerLevel("engines") <= 0) {
    log("Engines need power for evasive maneuvers.");
    return false;
  }
  state.task = { type: "evasive", label: "Evasive", timer: 2, duration: 2 };
  sfx("taskStarted");
  log("Evasive maneuver charging.");
  invalidateHud();
  return true;
}

function nearestSystem() {
  let best = null;
  let bestDistance = 1.25;
  for (const system of systems) {
    const distance = state.player.distance(vec2(system.x + 0.5, system.y + 0.5));
    if (distance < bestDistance) {
      best = system;
      bestDistance = distance;
    }
  }
  return best;
}

function distanceToSystemEntry(system) {
  return system ? state.player.distance(cellCenter(system.x, system.y)) : Infinity;
}

function nearestBulkhead(range = 1.35) {
  let best = null;
  let bestDistance = range;
  for (const bulkhead of bulkheads) {
    for (const cell of bulkhead.cells) {
      const distance = state.player.distance(cellCenter(cell.x, cell.y));
      if (distance < bestDistance) {
        best = { bulkhead, cell, distance };
        bestDistance = distance;
      }
    }
  }
  return best;
}

function nearestStorageCrate() {
  let best = null;
  let bestDistance = 1.25;
  for (let index = 0; index < storageCrateDefs.length; index += 1) {
    const crate = storageCrateDefs[index];
    const distance = state.player.distance(vec2(crate.x + 0.5, crate.y + 0.5));
    if (distance < bestDistance) {
      best = { ...crate, index };
      bestDistance = distance;
    }
  }
  return best;
}

function distanceToSystem(key) {
  const system = systems.find((entry) => entry.key === key);
  return system ? state.player.distance(cellCenter(system.x, system.y)) : Infinity;
}

function nearOpenWorkshopMachine() {
  return (state.processorOpen && distanceToSystem("scrap_processor") <= 1.25)
    || (state.craftingOpen && distanceToSystem("crafting_table") <= 1.25);
}

function canAccessStorageCrate(crate) {
  return crate && (nearOpenWorkshopMachine() || state.player.distance(cellCenter(crate.x, crate.y)) <= 1.25);
}

function openWorkshopStorageWithMachine() {
  if (!state.storageOpen && nearOpenWorkshopMachine()) openStorageCrate(0, { quiet: true });
}

function closePanelsOutOfRange() {
  if (state.mode !== "playing") return;
  if (state.powerOpen && distanceToSystem("pilot") > 1.25) closePilotPowerMenu(false, true);
  if (state.processorOpen && distanceToSystem("scrap_processor") > 1.25) setProcessorOpen(false, true);
  if (state.craftingOpen && distanceToSystem("crafting_table") > 1.25) setCraftingOpen(false, true);
  if (state.storageOpen && !canAccessStorageCrate(storageCrateDefs[state.activeStorageCrate])) closeStorageCrate();
}

function openStorageCrate(index, { force = false, quiet = false } = {}) {
  const crate = storageCrateDefs[index];
  if (!crate || !state.storageCrates[index]) return false;
  if (!force && !canAccessStorageCrate(crate)) {
    log("Move closer to the Workshop Storage crate.");
    return false;
  }
  state.storageOpen = true;
  state.activeStorageCrate = index;
  state.inventoryCrate = index;
  markPopupOpened("storage_crate");
  if (!quiet) {
    sfx("inventoryOpen");
    log(`${crate.label} opened.`);
  }
  return true;
}

function closeStorageCrate() {
  if (state.storageOpen) sfx("inventoryClose");
  state.storageOpen = false;
  state.activeStorageCrate = -1;
  markPopupClosed("storage_crate");
  return true;
}

function isWalkable(pos) {
  return isWalkableCell(Math.floor(pos.x), Math.floor(pos.y));
}

function interactionTarget() {
  if (isNearActiveBreach()) return { kind: "breach" };
  const weakSeal = weakSealUnderPlayer();
  if (weakSeal) return { kind: "weakSeal", target: weakSeal };
  const fire = nearestFire();
  if (fire) return { kind: "fire", target: fire };
  const storageCrate = nearestStorageCrate();
  if (storageCrate) return { kind: "storage", target: storageCrate };
  const bulkhead = nearestBulkhead();
  const system = nearestSystem();
  if (bulkhead && (!system || bulkhead.distance < distanceToSystemEntry(system))) {
    return { kind: "bulkhead", target: bulkhead };
  }
  return { kind: "system", target: system };
}

function bulkheadActionLabel(bulkhead) {
  if (bulkheadIsClosing(bulkhead)) return "Reopen Door";
  return bulkheadIsClosed(bulkhead) ? "Open Door" : "Seal Door";
}

function activeBulkheadInteraction() {
  if (state.mode !== "playing" || state.paused || currentCrewStatus()?.hp <= 0) return null;
  const { kind, target } = interactionTarget();
  return kind === "bulkhead" ? target : null;
}

function firstJumpGuideActive() {
  return state.mode === "playing" && !state.paused && !state.enemy
    && (!currentShipDrill() || currentShipDrill().id === "jump")
    && state.galaxy.current === "start" && currentCrewStatus()?.hp > 0;
}

function firstJumpHint() {
  if (!firstJumpGuideActive()) return "";
  if (state.galaxyOpen) return state.galaxyDestinationId ? "Confirm your jump" : "Select a connected destination";
  if (state.powerOpen) return "Open Galaxy Map";
  const { kind, target } = interactionTarget();
  if (kind !== "system" || target?.key !== "pilot") return "Go to the Pilot Console on the Bridge";
  return systemReadyForUse("pilot") ? "[E] Use Pilot Console" : "[E] Repair Pilot Console";
}

function interact() {
  if (state.mode === "menu") {
    beginRun();
    return;
  }

  if (state.paused) return;
  if (currentCrewStatus()?.hp <= 0) {
    log(medDeviceHasPower() ? "Med Device reviving crew." : "Crew down. Waiting for powered Med Device.");
    return;
  }

  const { kind, target } = interactionTarget();
  if (kind === "breach") {
    handleBreachPrimaryAction();
    return;
  }
  if (kind === "weakSeal") {
    startWeakSealPatchTask(target);
    return;
  }
  if (kind === "fire") {
    startFireExtinguishTask(target);
    return;
  }
  if (kind === "storage") {
    openStorageCrate(target.index);
    return;
  }
  if (kind === "bulkhead") {
    toggleBulkhead(target.bulkhead);
    return;
  }

  const system = target;
  if (!system) return;

  if (systemHealth(system.key) <= 0) {
    startMachineRepairTask(system);
    return;
  }

  if (system.key === "reactor") {
    state.task = { type: "reactor", label: "Boost reactor", timer: 2, duration: 2 };
    sfx("taskStarted");
  } else if (system.key === "shields") {
    state.task = { type: "shield_boost", label: "Boost shields", timer: 2, duration: 2 };
    sfx("taskStarted");
  } else if (system.key === "engines") {
    state.task = { type: "engine_boost", label: "Boost engines", timer: 2, duration: 2 };
    sfx("taskStarted");
  } else if (system.kind === "power") {
    log(`${system.label} status: ${Math.floor(systemHealth(system.key))}%. Use Pilot Console to allocate power.`);
  } else if (system.kind === "weapon") {
    fireWeapon(true);
  } else if (system.kind === "pilot") {
    if (state.powerOpen) closePilotPowerMenu();
    else openPilotPowerMenu();
  } else if (system.kind === "heal") {
    if (!systemReadyForUse("medbay")) {
      log("Med Device offline. Repair it first.");
      return;
    }
    if (effectivePowerLevel("medbay") <= 0) {
      log("Med Device needs power.");
      return;
    }
    state.oxygen = clamp(state.oxygen + 4, 0, 100);
    healCrew(18);
    sfx("repair");
    log("Med Device heals living crew. Down crew revives automatically.");
    advanceShipDrill("heal");
  } else if (system.kind === "craft") {
    if (system.key === "scrap_processor") {
      setProcessorOpen(!state.processorOpen);
    } else if (system.key === "crafting_table") {
      setCraftingOpen(!state.craftingOpen);
    }
  }
}

function fireWeapon(manual = false) {
  if (!state.enemy) {
    if (manual) log("No enemy target.");
    return;
  }
  const weaponHealth = systemHealth("weapons");
  if (weaponHealth <= 0) {
    if (manual) log("Weapons offline. Repair them first.");
    return;
  }
  if (state.weaponCharge < 100) {
    if (manual) log(`Weapons charging: ${Math.floor(state.weaponCharge)}%.`);
    return;
  }
  const damage = Math.round((18 + (manual ? 6 : 0)) * (0.55 + weaponHealth / 180));
  state.enemy.hull -= damage;
  state.weaponCharge = 0;
  state.autoFireDelayTimer = 0;
  state.weaponFlash = 0.35;
  addScreenShake(0.2, 0.2, 118);
  sfx("weapon");
  addImpactRing(vec2(21.5, 3.5), "#ffb06f", 1.15, 0.48);
  addParticles(vec2(21.5, 3.5), "#ffb06f", 18, 2.2, 0.62, 0.06);
  addHitStop(0.035);
  addFloatingText(`-${damage}`, vec2(21.5, 3.5), "#ffb06f");
  log(`Weapons hit for ${damage}.`);
  if (state.enemy.hull <= 0) {
    const defeatedEnemy = { boss: Boolean(state.enemy.boss), type: state.enemy.type };
    const reward = lootAmount(state.enemy.reward ?? 5, "scrap");
    const researchReward = Math.max(1, state.enemy.researchReward ?? 1);
    addInventoryItem("scrap", reward, "storage");
    addInventoryItem("research_data", researchReward, "storage");
    showReward(formatGalaxyReward([
      [reward, "Scrap"],
      [researchReward, "Accord Research Data"],
    ]));
    saveCurrentMusicPosition();
    state.enemy = null;
    updateMusicAsset();
    log(`Enemy disabled. Salvage recovered with ${researchReward} Accord Research Data.`);
    if (!state.outcome && (defeatedEnemy.boss || defeatedEnemy.type === "blockade_frigate_boss")) {
      endRun("win", "Sector cleared. The jump vector is stable.");
    }
  }
}

function breachSpotKey(spot) {
  return `${spot.room}:${spot.x},${spot.y}`;
}

function weakSealAt(spot) {
  return state.weakSeals?.find((seal) => seal.room === spot.room && seal.x === spot.x && seal.y === spot.y) ?? null;
}

function weakSealUnderPlayer() {
  const cell = currentPlayerCell();
  return state.weakSeals?.find((seal) => seal.x === cell.x && seal.y === cell.y) ?? null;
}

function removeWeakSealAt(spot) {
  if (!state.weakSeals?.length) return false;
  const key = breachSpotKey(spot);
  const before = state.weakSeals.length;
  state.weakSeals = state.weakSeals.filter((seal) => breachSpotKey(seal) !== key);
  return state.weakSeals.length !== before;
}

function showNoCarriedPatchKitFeedback() {
  sfx("inventoryInvalid");
  addFloatingText("NO PATCH KIT IN INVENTORY", state.player, "#ff5c5c");
  log("No patch kit in inventory.");
}

function startWeakSealPatchTask(seal = weakSealUnderPlayer()) {
  if (!seal) return false;
  if (countItemInSlots(activeCrewInventory(), "patch_kit") <= 0) {
    showNoCarriedPatchKitFeedback();
    return false;
  }
  state.task = {
    type: "weak_seal_patch",
    label: "Patch seal",
    timer: WEAK_SEAL_PATCH_DURATION,
    duration: WEAK_SEAL_PATCH_DURATION,
    x: seal.x,
    y: seal.y,
    room: seal.room,
  };
  sfx("taskStarted");
  log("Patching weak seal.");
  return true;
}

function finishWeakSealPatchTask(task) {
  const seal = weakSealAt(task);
  if (!seal) return false;
  if (!removeItemFromSlots(activeCrewInventory(), "patch_kit", 1)) {
    showNoCarriedPatchKitFeedback();
    return false;
  }
  removeWeakSealAt(seal);
  refreshResourceTotals();
  sfx("repair");
  addFloatingText("REPAIRED", cellCenter(seal.x, seal.y), "#9dffcf");
  log("Weak seal permanently patched.");
  return true;
}

function upsertWeakSealFromBreach(breach) {
  if (!breach) return null;
  state.weakSeals ??= [];
  const existing = weakSealAt(breach);
  if (existing) {
    existing.severity = breach.severity;
    existing.reopened = false;
    return existing;
  }
  const seal = { x: breach.x, y: breach.y, room: breach.room, severity: breach.severity, reopened: false };
  state.weakSeals.push(seal);
  return seal;
}

function weightedChoice(options) {
  const total = options.reduce((sum, option) => sum + (option.weight ?? 1), 0);
  let roll = Math.random() * total;
  for (const option of options) {
    roll -= option.weight ?? 1;
    if (roll <= 0) return option;
  }
  return options[options.length - 1];
}

function chooseBreachSpot(roomName = "") {
  const normalizedRoom = normalizeRoomName(roomName);
  const baseChoices = normalizedRoom ? breachCells.filter((cell) => cell.room === normalizedRoom) : breachCells;
  const choices = baseChoices.length ? baseChoices : breachCells;
  const byKey = new Map(choices.map((cell) => [breachSpotKey(cell), { ...cell, weight: 1, weakSeal: null }]));
  for (const seal of state.weakSeals ?? []) {
    if (normalizedRoom && seal.room !== normalizedRoom) continue;
    const key = breachSpotKey(seal);
    const existing = byKey.get(key);
    if (existing) {
      existing.weight = Math.max(existing.weight, WEAK_SEAL_REOPEN_WEIGHT);
      existing.weakSeal = seal;
    } else {
      byKey.set(key, { ...seal, weight: WEAK_SEAL_REOPEN_WEIGHT, weakSeal: seal });
    }
  }
  return weightedChoice([...byKey.values()]);
}

function restoreBreachRoom(roomName) {
  if (roomName) setRoomState(roomName, { pressure: 86, oxygen: Math.max(getRoomState(roomName).oxygen, 82) });
  state.oxygen = clamp(averageRoomMetric("oxygen"), 0, 100);
}

function finishBreachPermanentRepair(message = "Breach permanently repaired.") {
  if (!state.breach) return false;
  const breach = { ...state.breach };
  stopBreachSound();
  removeWeakSealAt(breach);
  state.breach = null;
  state.breachTimer = 0;
  restoreBreachRoom(breach.room);
  sfx("repair");
  addFloatingText("REPAIRED", state.player, "#9dffcf");
  log(message);
  return true;
}

function finishBreachWeakSealImmediate(message = "Breach sealed, but a weak seal remains. That spot is more likely to reopen.") {
  if (!state.breach) return false;
  const breach = { ...state.breach };
  stopBreachSound();
  upsertWeakSealFromBreach(breach);
  state.breach = null;
  state.breachTimer = 0;
  restoreBreachRoom(breach.room);
  sfx("repair");
  addFloatingText("WEAK SEAL", state.player, "#ffcf8a");
  log(message);
  return true;
}

function finishBreachWeakSeal() {
  if (state.breach && !state.breach.finalChoice && state.breach.alignment >= 100) openBreachSealChoice();
  if (!state.breach?.finalChoice) {
    log("Finish alignment before sealing the breach.");
    return false;
  }
  return finishBreachWeakSealImmediate();
}

function finishBreachWithPatchKit() {
  if (state.breach && !state.breach.finalChoice && state.breach.alignment >= 100) openBreachSealChoice();
  if (!state.breach?.finalChoice) {
    log("Finish alignment before using a Patch Kit on the breach.");
    return false;
  }
  if (!consumeCarriedPatchKitForBreachRepair()) return false;
  return finishBreachPermanentRepair("Patch Kit fused the breach into a permanent repair.");
}

function openBreachSealChoice() {
  if (!state.breach) return false;
  state.breach.alignment = 100;
  state.breach.patched = true;
  state.breach.sealed = true;
  state.breach.finalChoice = true;
  stopBreachSound();
  setBreachFeedback("success", "Patch seated");
  addFloatingText("SEAL READY", state.player, "#ffcf8a");
  log("Alignment complete. Press E to leave a weak seal, or use a carried Patch Kit for permanent repair.");
  return true;
}

function shuffleClampOrder() {
  const order = [0, 1, 2, 3];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }
  return order;
}

function retargetBreachAlignment(breach = state.breach) {
  if (!breach) return;
  breach.alignTarget = randomRange(0.24, 0.76);
}

function initializeBreachMinigame(breach) {
  breach.alignCursor = randomRange(0.08, 0.92);
  breach.alignDirection = Math.random() < 0.5 ? -1 : 1;
  breach.alignFeedback = "";
  breach.alignFeedbackTimer = 0;
  retargetBreachAlignment(breach);
  breach.clampOrder = shuffleClampOrder();
  breach.lockedClamps = [];
  breach.nextClamp = breach.clampOrder[0];
  breach.clampFeedback = "";
  breach.clampFeedbackTimer = 0;
}

function alignMarkerSpeed(breach = state.breach) {
  if (!breach) return 0;
  const severitySpeed = breach.severity === "crack" ? 0.56 : breach.severity === "rupture" ? 0.86 : 0.68;
  const roleFactor = currentCrew().key === "engineer" ? 0.8 : 1;
  const spaceFactor = isBreachAlignStageActive() && isDown("Space", " ") ? 1.85 : 1;
  return severitySpeed * roleFactor * spaceFactor;
}

function alignTargetWidth(breach = state.breach) {
  if (!breach) return 0.16;
  const base = breach.severity === "crack" ? 0.2 : breach.severity === "rupture" ? 0.14 : 0.17;
  return base * (currentCrew().key === "engineer" ? 1.28 : 1);
}

function setBreachFeedback(kind, text) {
  if (!state.breach) return;
  state.breach.alignFeedback = kind;
  state.breach.alignFeedbackText = text;
  state.breach.alignFeedbackTimer = 0.75;
}

function setClampFeedback(kind, text) {
  if (!state.breach) return;
  state.breach.clampFeedback = kind;
  state.breach.clampFeedbackText = text;
  state.breach.clampFeedbackTimer = 0.85;
}

function nextRequiredClamp(breach = state.breach) {
  if (!breach) return 0;
  breach.clampOrder ??= [0, 1, 2, 3];
  breach.lockedClamps ??= [];
  breach.nextClamp = breach.clampOrder[breach.lockedClamps.length] ?? breach.clamps ?? 0;
  return breach.nextClamp;
}

function applyBreachOpeningCrewDamage(breach) {
  const crew = currentCrewStatus();
  if (!breach || !crew || crew.hp <= 0) return false;
  const breachPos = cellCenter(breach.x, breach.y);
  if (state.player.distance(breachPos) > BREACH_OPEN_DAMAGE_RANGE) return false;
  const damage = BREACH_OPEN_DAMAGE[breach.severity] ?? BREACH_OPEN_DAMAGE.hole;
  const damaged = injureCrew(state.selectedCrew, damage);
  if (!damaged) return false;
  addFloatingText(`-${damage} HP`, state.player, "#ff8a6a");
  addScreenShake(0.16, 0.2, 82);
  return true;
}

function applyBreachOpeningSystemDamage(breach) {
  if (!breach) return false;
  const damagedSystems = [];
  for (const system of systems) {
    if (system.room !== breach.room) continue;
    if (systemDamageImmune(system.key)) continue;
    const distance = Math.max(Math.abs(system.x - breach.x), Math.abs(system.y - breach.y));
    if (distance > BREACH_SYSTEM_DAMAGE_RANGE) continue;
    const before = systemHealth(system.key);
    if (before <= 0) continue;
    const damage = distance <= 1 ? BREACH_ADJACENT_SYSTEM_DAMAGE : BREACH_NEAR_SYSTEM_DAMAGE;
    damageSystem(system.key, damage);
    const after = systemHealth(system.key);
    if (after >= before) continue;
    damagedSystems.push(system.label);
    addFloatingText(after <= 0 ? "OFFLINE" : "DAMAGED", cellCenter(system.x, system.y), after <= 0 ? "#ff665c" : "#ff9b75");
  }
  if (!damagedSystems.length) return false;
  log(`Breach shock damaged ${damagedSystems.join(", ")}.`);
  return true;
}

function spawnBreach(roomName = "", forcedSeverity = "", { drill = false } = {}) {
  if (state.breach) return false;
  const choice = chooseBreachSpot(roomName);
  if (choice.weakSeal) choice.weakSeal.reopened = true;
  const severity = BREACH_SEVERITIES.includes(forcedSeverity)
    ? forcedSeverity
    : choice.weakSeal?.severity && BREACH_SEVERITIES.includes(choice.weakSeal.severity)
      ? choice.weakSeal.severity
    : BREACH_SEVERITIES[Math.floor(Math.random() * BREACH_SEVERITIES.length)];
  state.breach = {
    drill,
    x: choice.x,
    y: choice.y,
    room: choice.room,
    severity,
    alignment: 0,
    clamps: 0,
    weld: 0,
    patched: false,
    sealed: false,
    finalChoice: false,
    reopenedWeakSeal: Boolean(choice.weakSeal),
    integrity: 100,
  };
  initializeBreachMinigame(state.breach);
  state.breachTimer = 0;
  addScreenShake(0.48, 0.48, 78);
  sfx("breach");
  addImpactRing(cellCenter(choice.x, choice.y), "#ff8a5c", 1.4, 0.72);
  addParticles(cellCenter(choice.x, choice.y), "#ff8a5c", 26, 2.6, 0.92, 0.08);
  addHitStop(0.09);
  addFloatingText("BREACH", cellCenter(choice.x, choice.y), "#ff8a5c");
  log(`Hull breach in ${choice.room}.`);
  if (!drill && !triggerEmergencySealantFoam("breach", state.breach)) {
    applyBreachOpeningSystemDamage(state.breach);
    applyBreachOpeningCrewDamage(state.breach);
  }
  return true;
}

function completeBreachRepair() {
  return finishBreachPermanentRepair();
}

function isNearActiveBreach(range = 1.25) {
  return Boolean(state.breach && state.player.distance(cellCenter(state.breach.x, state.breach.y)) < range);
}

function isBreachAlignStageActive() {
  return Boolean(state.breach && isNearActiveBreach() && state.breach.alignment < 100 && !state.breach.finalChoice);
}

function breachRepairStage(breach = state.breach) {
  if (!breach) return { label: "", shortLabel: "", progress: 0, blocked: false, finalChoice: false };
  if (breach.finalChoice) return { label: "Choose patch finish", shortLabel: "Finish", progress: 100, blocked: false, finalChoice: true };
  if (breach.alignment < 100) {
    return { label: "Align breach", shortLabel: "Align", progress: breach.alignment, blocked: false, finalChoice: false };
  }
  return { label: "Choose patch finish", shortLabel: "Finish", progress: 100, blocked: false, finalChoice: true };
}

function startBreachRepairTask(autoContinue = false) {
  if (!state.breach || !isNearActiveBreach()) return false;
  const stage = breachRepairStage();
  if (stage.finalChoice) {
    log("Choose Seal Only or Use Patch Kit to finish the breach.");
    sfx("inventoryInvalid");
    return false;
  }
  const advanced = advanceBreachRepairStep();
  if (advanced && autoContinue) log(`${stage.label} advanced.`);
  return advanced;
}

function handleBreachPrimaryAction() {
  if (!state.breach || !isNearActiveBreach()) return false;
  if (state.breachInputCooldown > 0) return false;

  const stage = breachRepairStage();
  state.breachInputCooldown = BREACH_PRIMARY_ACTION_COOLDOWN;
  if (stage.finalChoice) {
    return finishBreachWeakSeal();
  }

  return advanceBreachRepairStep();
}

function alignBreachRig() {
  if (!state.breach) return false;
  if (state.breach.patched) {
    log("Emergency patch is already aligned.");
    return false;
  }
  state.breach.alignCursor ??= 0.5;
  state.breach.alignTarget ??= 0.5;
  const cursor = state.breach.alignCursor;
  const target = state.breach.alignTarget;
  const width = alignTargetWidth();
  const distance = Math.abs(cursor - target);
  const engineerFactor = currentCrew().key === "engineer" ? 1.12 : 1;
  let gain = 0;
  if (distance <= width / 2) {
    gain = 35 * engineerFactor;
    setBreachFeedback("success", "Aligned");
    sfx("repair");
    addFloatingText("ALIGN", state.player, "#9dffcf");
    log(`Alignment hit: +${Math.floor(gain)}%.`);
  } else if (distance <= width / 2 + 0.12) {
    gain = 15 * engineerFactor;
    setBreachFeedback("near", "Near miss");
    sfx("bulkheadClose");
    addFloatingText("NEAR", state.player, "#ffcf8a");
    log(`Near miss: +${Math.floor(gain)}% alignment.`);
  } else {
    setBreachFeedback("miss", "Miss");
    sfx("inventoryInvalid");
    addScreenShake(0.08, 0.1, 78);
    log("Alignment missed. Time the marker inside the green zone.");
  }
  state.breach.alignment = clamp(state.breach.alignment + gain, 0, 100);
  retargetBreachAlignment();
  if (state.breach.alignment >= 100) {
    state.breach.patched = true;
    state.breach.sealed = true;
    state.breach.alignment = 100;
    if (currentCrew().key === "engineer") {
      return finishBreachPermanentRepair("Engineer permanently repaired the breach.");
    }
    openBreachSealChoice();
  }
  return true;
}

function clampBreachRig(clampIndex = null) {
  if (!state.breach) return false;
  if (!state.breach.patched) {
    log("Align the emergency patch first.");
    return false;
  }
  if (state.breach.clamps >= 4) {
    log("All breach clamps are set.");
    return false;
  }
  const expected = nextRequiredClamp();
  const selected = clampIndex == null ? expected : Number.parseInt(clampIndex, 10);
  if (selected !== expected) {
    setClampFeedback("miss", currentCrew().key === "engineer" ? "Wrong clamp caught" : "Wrong clamp");
    sfx("inventoryInvalid");
    if (currentCrew().key !== "engineer") addScreenShake(0.07, 0.09, 72);
    log(currentCrew().key === "engineer" ? "Wrong clamp, but the Engineer keeps the rig steady." : "Wrong clamp. Lock the highlighted clamp.");
    return false;
  }
  state.breach.lockedClamps ??= [];
  if (!state.breach.lockedClamps.includes(expected)) state.breach.lockedClamps.push(expected);
  state.breach.clamps = state.breach.lockedClamps.length;
  state.breach.nextClamp = state.breach.clampOrder?.[state.breach.clamps] ?? state.breach.clamps;
  setClampFeedback("success", `Clamp ${state.breach.clamps}/4`);
  sfx("bulkheadClose");
  addFloatingText("CLAMP", state.player, "#9dffcf");
  log(state.breach.clamps >= 4 ? "All clamps locked. Ready to weld." : `Clamp ${state.breach.clamps}/4 locked.`);
  return true;
}

function weldBreachRig() {
  if (!state.breach) return false;
  if (state.breach.clamps < 4) {
    log("All clamps must be locked before welding.");
    return false;
  }
  if (state.breach.finalChoice) {
    log("Choose Seal Only or Use Patch Kit to finish the breach.");
    return false;
  }
  const roleFactor = currentCrew().key === "engineer" ? 1.15 : 1;
  const gain = 36 * breachWeldMultiplier(state.breach.severity) * roleFactor;
  state.breach.weld = clamp(state.breach.weld + gain, 0, 100);
  sfx("repair");
  log(`Breach weld ${Math.floor(state.breach.weld)}%.`);
  if (state.breach.weld >= 100) {
    if (currentCrew().key === "engineer") finishBreachPermanentRepair("Engineer permanently repaired the breach.");
    else {
      state.breach.sealed = true;
      state.breach.patched = true;
      state.breach.finalChoice = true;
      stopBreachSound();
      addFloatingText("SEAL READY", state.player, "#ffcf8a");
      log("Breach sealed. Choose Seal Only for a weak seal or spend a carried Patch Kit for permanent repair.");
    }
  }
  return true;
}

function advanceBreachRepairStep() {
  if (!state.breach) return false;
  if (state.breach.finalChoice) return finishBreachWeakSeal();
  if (state.breach.alignment < 100) return alignBreachRig();
  if (currentCrew().key === "engineer") return finishBreachPermanentRepair("Engineer permanently repaired the breach.");
  return openBreachSealChoice();
}

function updateTask(dt) {
  if (!state.task) return;
  if (state.task.type === "fire") {
    const fire = fireByKey(state.task.fireKey);
    if (!fire) {
      state.task = null;
      return;
    }
    if (!isNearFire(fire)) {
      fire.beingExtinguished = false;
      state.task = null;
      log("Fire suppression interrupted.");
      return;
    }
    fire.beingExtinguished = true;
  }
  if (state.task.type === "system_repair") {
    const system = systemByKey(state.task.systemKey);
    if (!system) {
      state.task = null;
      return;
    }
    const fire = nearestFire();
    if (fire) {
      state.task = null;
      log("Machine repair interrupted by nearby fire.");
      startFireExtinguishTask(fire);
      return;
    }
    if (distanceToSystem(system.key) > 1.35) {
      state.task = null;
      log("Machine repair interrupted.");
      return;
    }
    if (!systemNeedsRepair(system.key)) {
      state.task = null;
      return;
    }
  }
  if (state.task.type === "weak_seal_patch") {
    const seal = weakSealAt(state.task);
    const cell = currentPlayerCell();
    if (!seal) {
      state.task = null;
      return;
    }
    if (cell.x !== state.task.x || cell.y !== state.task.y) {
      state.task = null;
      log("Weak seal patch interrupted.");
      return;
    }
  }
  state.task.timer -= dt;
  if (state.task.timer > 0) return;

  const task = state.task;
  state.task = null;
  if (task.type === "fire") {
    const fire = fireByKey(task.fireKey);
    extinguishFire(fire);
  }
  if (task.type === "system_repair") {
    const system = systemByKey(task.systemKey);
    if (system) {
      repairSystem(system.key, 100);
      sfx("repair");
      addFloatingText("REPAIRED", cellCenter(system.x, system.y), "#78f2e1");
      log(`${system.label} repaired.`);
    }
  }
  if (task.type === "weak_seal_patch") {
    finishWeakSealPatchTask(task);
  }
  if (task.type === "reactor") {
    if (!requireSystemReady("reactor", "boosting reactor")) return;
    const boostBonus = currentCrew().key === "engineer" ? 2 : 1;
    state.reactorBoostBonus = Math.max(activeReactorBoostBonus(), boostBonus);
    state.reactorBoostTimer = 120;
    repairSystem("reactor", 8);
    sfx("repair");
    addFloatingText(`+${state.reactorBoostBonus} ENERGY 2:00`, state.player, "#78f2e1");
    log(`Boost Reactor active: +${state.reactorBoostBonus} energy for 120s.`);
  }
  if (task.type === "shield_boost") {
    if (!requireSystemReady("shields", "boosting shields")) return;
    state.shieldBoostBonus = Math.max(activeShieldBoostBonus(), 1);
    state.shieldBoostTimer = AUX_BOOST_DURATION;
    repairSystem("shields", 6);
    sfx("shield");
    addFloatingText("+1 SHIELDS 1:00", state.player, "#8fd9ff");
    log("Shield boost active: +1 shield level for 60s.");
  }
  if (task.type === "engine_boost") {
    if (!requireSystemReady("engines", "boosting engines")) return;
    state.engineBoostBonus = Math.max(activeEngineBoostBonus(), 1);
    state.engineBoostTimer = AUX_BOOST_DURATION;
    repairSystem("engines", 6);
    sfx("map");
    addFloatingText("+DODGE 1:00", state.player, "#9ad6ff");
    log("Engine boost active: improved dodge for 60s.");
  }
  if (task.type === "evasive") {
    if (!requireSystemReady("pilot", "evasive maneuvers") || !requireSystemReady("engines", "evasive maneuvers")) return;
    const dodgeBonus = currentCrew().key === "pilot" ? 0.5 : 0.25;
    state.power.evasiveTimer = EVASIVE_BOOST_DURATION;
    state.power.evasiveDodgeBonus = dodgeBonus;
    sfx("map");
    addFloatingText(`EVASIVE +${Math.round(dodgeBonus * 100)}% 2:00`, state.player, "#9ad6ff");
    log(`Evasive maneuver active: +${Math.round(dodgeBonus * 100)}% dodge for 120s.`);
  }
  if (task.type === "breach") {
    if (!isNearActiveBreach(1.35)) {
      log("Breach repair interrupted.");
      return;
    }
    const advanced = advanceBreachRepairStep();
    if (advanced && state.breach && isNearActiveBreach(1.35) && !breachRepairStage().finalChoice) {
      startBreachRepairTask(true);
    }
  }
}

function updateBreachMinigame(dt) {
  const breach = state.breach;
  if (!breach) return;
  if (breach.alignFeedbackTimer > 0) breach.alignFeedbackTimer = Math.max(0, breach.alignFeedbackTimer - dt);
  if (breach.clampFeedbackTimer > 0) breach.clampFeedbackTimer = Math.max(0, breach.clampFeedbackTimer - dt);
  if (breach.alignment >= 100 || breach.finalChoice) return;
  breach.alignCursor ??= 0.5;
  breach.alignDirection ??= 1;
  breach.alignCursor += breach.alignDirection * alignMarkerSpeed(breach) * dt;
  if (breach.alignCursor >= 1) {
    breach.alignCursor = 1;
    breach.alignDirection = -1;
  } else if (breach.alignCursor <= 0) {
    breach.alignCursor = 0;
    breach.alignDirection = 1;
  }
}

function updateCombat(dt) {
  const weaponsReady = systemReadyForUse("weapons");
  const weaponHealth = weaponsReady ? systemHealth("weapons") / 100 : 0;
  const weaponPower = effectivePowerLevel("weapons");
  const reactorHealth = systemHealth("reactor") / 100;
  const peaceRechargeMultiplier = state.enemy ? 1 : PEACE_RECHARGE_MULTIPLIER;
  const chargeRate = weaponsReady && weaponPower > 0
    ? balance.weaponChargeBase * (0.45 + weaponHealth * 0.35 + reactorHealth * 0.2) * powerEffect("weapons") * peaceRechargeMultiplier
    : 0;
  state.weaponCharge = clamp(state.weaponCharge + chargeRate * dt, 0, 100);

  if (state.enemy && state.autoFire && state.weaponCharge >= 100 && weaponsReady && weaponPower > 0 && weaponHealth > 0) {
    state.autoFireDelayTimer += dt;
    if (state.autoFireDelayTimer >= AUTO_FIRE_DELAY) {
      fireWeapon(false);
      state.autoFireDelayTimer = 0;
    }
  } else {
    state.autoFireDelayTimer = 0;
  }

  if (!state.enemy) return;
  if (state.heavyBreachWarningTimer > 0) {
    state.heavyBreachWarningTimer = Math.max(0, state.heavyBreachWarningTimer - dt);
    if (state.heavyBreachWarningTimer <= 0) resolveHeavyEnemyBreachWarning();
  }
  state.enemy.fireTimer -= dt;
  if (state.enemy.fireTimer <= 0) {
    state.enemy.fireTimer = state.enemy.fireDelay ?? 4;
    const dodge = combatDodgeChance();
    if (Math.random() < dodge) {
      log("Pilot evaded incoming fire.");
      return;
    }
    const damage = state.enemy.damage ?? (state.enemy.heavy ? balance.enemyHeavyDamage : balance.enemyStandardDamage);
    const damagedSystem = applyEnemyHit(damage, state.enemy.heavy);
    state.enemy.volley += 1;
    if (state.enemy.breachWarning && damagedSystem && Math.random() < (state.enemy.breachChance ?? 0.85)) queueHeavyEnemyBreachWarning(damagedSystem.key);
  }
}

function equalizeOpenBulkheads(dt) {
  for (const bulkhead of bulkheads) {
    if (bulkheadIsClosed(bulkhead) || bulkhead.rooms.length < 2) continue;
    const [roomA, roomB] = bulkhead.rooms;
    const a = getRoomState(roomA);
    const b = getRoomState(roomB);
    const pressureDelta = (b.pressure - a.pressure) * dt * 0.32;
    const oxygenDelta = (b.oxygen - a.oxygen) * dt * 0.24;
    setRoomState(roomA, { pressure: a.pressure + pressureDelta, oxygen: a.oxygen + oxygenDelta });
    setRoomState(roomB, { pressure: b.pressure - pressureDelta, oxygen: b.oxygen - oxygenDelta });
  }
}

function applyLifeSupport(dt) {
  const hp = systemHealth("life_support") / 100;
  if (hp <= 0) return;
  const power = powerEffect("lifeSupport");
  for (const room of rooms) {
    const roomState = getRoomState(room.name);
    const closedPenalty = bulkheads.some((bulkhead) => bulkhead.rooms.includes(room.name) && bulkheadIsClosed(bulkhead)) ? 0.45 : 1;
    setRoomState(room.name, {
      oxygen: roomState.oxygen + dt * 0.45 * hp * closedPenalty * power,
      pressure: roomState.pressure + dt * 0.18 * hp * closedPenalty * power,
    });
  }
}

function updatePower(dt) {
  if (state.powerTransferPopup?.timer > 0) {
    state.powerTransferPopup.timer = Math.max(0, state.powerTransferPopup.timer - dt);
    if (state.powerTransferPopup.timer <= 0) state.powerTransferPopup.entries = [];
  }
  if (state.power.evasiveTimer > 0) {
    state.power.evasiveTimer = Math.max(0, state.power.evasiveTimer - dt);
    if (state.power.evasiveTimer <= 0) state.power.evasiveDodgeBonus = 0;
  }
  if (state.reactorBoostTimer > 0) {
    state.reactorBoostTimer = Math.max(0, state.reactorBoostTimer - dt);
    if (state.reactorBoostTimer <= 0) state.reactorBoostBonus = 0;
  }
  if (state.shieldBoostTimer > 0) {
    state.shieldBoostTimer = Math.max(0, state.shieldBoostTimer - dt);
    if (state.shieldBoostTimer <= 0) state.shieldBoostBonus = 0;
  }
  if (state.engineBoostTimer > 0) {
    state.engineBoostTimer = Math.max(0, state.engineBoostTimer - dt);
    if (state.engineBoostTimer <= 0) state.engineBoostBonus = 0;
  }
  const shieldHp = systemHealth("shields") / 100;
  if (shieldHp <= 0) {
    state.shield = 0;
  } else if (powerLevel("shields") > 0) {
    const peaceRechargeMultiplier = state.enemy ? 1 : PEACE_RECHARGE_MULTIPLIER;
    state.shield = clamp(state.shield + dt * shieldHp * powerLevel("shields") * 0.42 * peaceRechargeMultiplier, 0, SHIELD_MAX);
  }
}

function updateRoomSimulation(dt) {
  equalizeOpenBulkheads(dt);
  applyLifeSupport(dt);

  if (state.breach && !state.breach.drill) {
    const roomState = getRoomState(state.breach.room);
    const leak = breachLeakRate(state.breach);
    setRoomState(state.breach.room, {
      pressure: roomState.pressure - dt * leak,
      oxygen: roomState.oxygen - dt * leak * 0.72 * breachOxygenMultiplier(),
    });
  }

  for (const fire of [...state.fires]) {
    if (fire.drill || !fireAtCell(fire.x, fire.y)) continue;
    const activelyExtinguishing = state.task?.type === "fire" && state.task.fireKey === fireKey(fire) && isNearFire(fire);
    fire.beingExtinguished = Boolean(activelyExtinguishing);
    if (!fire.beingExtinguished) {
      fire.timer = (fire.timer ?? 0) + dt;
      if (fire.timer >= FIRE_SPREAD_INTERVAL) spreadFire(fire);
    }
    const roomName = fire.room || getRoomAtCell(fire.x, fire.y);
    const roomState = getRoomState(roomName);
    const insulationFactor = fireMitigationFactor();
    setRoomState(roomName, {
      oxygen: roomState.oxygen - dt * (balance.fireOxygenDrain + fire.intensity * 0.8) * insulationFactor,
      pressure: roomState.pressure - dt * 0.15,
    });
    for (const system of systems) {
      if (system.room === roomName && Math.abs(system.x - fire.x) <= 1 && Math.abs(system.y - fire.y) <= 1) {
        damageSystem(system.key, dt * balance.fireSystemDamage * fire.intensity * insulationFactor);
      }
    }
  }

  state.oxygen = clamp(averageRoomMetric("oxygen"), 0, 100);
}

function updateHazards(dt) {
  state.galaxyRouteBlockedFlash = Math.max(0, (state.galaxyRouteBlockedFlash || 0) - dt);
  for (const floater of state.floaters) {
    floater.timer -= dt;
    floater.y -= dt * 0.55;
  }
  state.floaters = state.floaters.filter((floater) => floater.timer > 0);
  for (const ring of state.impactRings) ring.timer -= dt;
  state.impactRings = state.impactRings.filter((ring) => ring.timer > 0);
  if (state.breach) {
    state.breachTimer += dt;
    if (!state.breach.drill && state.breachTimer > 9) {
      state.hull = clamp(state.hull - dt * 2.4, 0, 100);
    }
  }
  updateRoomSimulation(dt);
}

function updateInput(dt) {
  if (state.uiScreen === UI_SCREEN.tutorialRestart) return;
  if (state.tutorialOpen) {
    if (wasPressed("Escape", "Esc")) {
      skipTutorial();
      return;
    }
    if (wasPressed("ArrowLeft", "Backspace")) {
      previousTutorialSlide();
      return;
    }
    if (wasPressed("Enter", "Space", " ", "KeyE", "e", "ArrowRight")) {
      nextTutorialSlide();
      return;
    }
    return;
  }
  if (state.storyIntroOpen) {
    if (wasPressed("Escape", "Esc")) {
      skipStoryIntro();
      return;
    }
    if (wasPressed("ArrowLeft", "Backspace")) {
      previousStoryIntroSlide();
      return;
    }
    if (wasPressed("Enter", "Space", " ", "KeyE", "e", "ArrowRight")) {
      nextStoryIntroSlide();
      return;
    }
    return;
  }
  if (wasPressed("Escape", "Esc")) {
    if (state.mode === "playing" && !state.paused && closeTopPopup()) return;
    togglePauseScreen();
  }
  if (state.mode === "menu") {
    if (state.storyIntroGateOpen) {
      if (wasPressed("Enter", "Space", " ", "KeyE", "e")) startStoryIntroGate();
      return;
    }
    if (wasPressed("Enter", "Space", " ", "KeyE", "e")) {
      beginRun();
      return;
    }
    for (let index = 0; index < crewRoles.length; index += 1) {
      if (wasPressed(`Digit${index + 1}`, `${index + 1}`)) {
        state.selectedCrew = index;
        sfx("crewSelected");
      }
    }
    return;
  }

  for (let index = 0; index < crewRoles.length; index += 1) {
    if (wasPressed(`Digit${index + 1}`, `${index + 1}`)) {
      state.selectedCrew = index;
      sfx("crewSelected");
      log(`${crewRoles[index].name} is now leading.`);
    }
  }
  if (state.paused) return;

  state.breachInputCooldown = Math.max(0, (state.breachInputCooldown || 0) - dt);
  if (wasPressed("KeyE", "e")) interact();
  if (wasPressed("Tab")) toggleInventory();
  if (wasPressed("Space", " ") && !isBreachAlignStageActive()) fireWeapon(true);
  const input = vec2(
    (isDown("KeyD", "d", "ArrowRight") ? 1 : 0) - (isDown("KeyA", "a", "ArrowLeft") ? 1 : 0),
    (isDown("KeyS", "s", "ArrowDown") ? 1 : 0) - (isDown("KeyW", "w", "ArrowUp") ? 1 : 0),
  );

  if (input.length()) {
    if (state.moveTarget) clearMoveRoute();
    const move = input.normalize().scale(4.8 * dt);
    const start = state.player;
    const nextX = start.add(vec2(move.x, 0));
    if (move.x && isWalkableForPlayer(nextX)) state.player = nextX;
    const nextY = state.player.add(vec2(0, move.y));
    if (move.y && isWalkableForPlayer(nextY)) state.player = nextY;
    state.playerVelocity = state.player.subtract(start);
  } else if (state.path.length) {
    const target = state.path[0];
    const delta = target.subtract(state.player);
    const distance = delta.length();
    const step = 4.2 * dt;
    const move = distance <= step ? delta : delta.normalize().scale(step);
    const next = distance <= step ? target : state.player.add(move);
    if (!isWalkableForPlayer(next)) {
      updateRouteAfterBulkheadLock();
      state.playerVelocity = vec2();
      return;
    }
    state.player = next;
    state.playerVelocity = move;
    if (distance <= step) {
      state.path.shift();
      if (!state.path.length) {
        const action = state.pendingAction;
        clearMoveRoute();
        if (action === "interact") interact();
      }
    }
  } else {
    state.playerVelocity = vec2();
  }
}

function updatePrompt() {
  if (state.tutorialOpen) {
    state.prompt = "Tutorial paused. Press Enter or E for next, Esc to skip.";
    return;
  }
  if (state.storyIntroOpen) {
    state.prompt = "Briefing open. Press Enter or E for next, Esc to skip.";
    return;
  }
  if (state.storyIntroGateOpen && state.mode === "menu") {
    state.prompt = "Press Enter or E to start game.";
    return;
  }
  if (state.mode === "menu") {
    state.prompt = "Press Enter or E to start run.";
    return;
  }
  if (state.paused) {
    state.prompt = "Paused. Esc resumes.";
    return;
  }
  if (currentCrewStatus()?.hp <= 0) {
    state.prompt = medDeviceHasPower()
      ? "Med Device reviving crew."
      : "Crew down. Waiting for powered Med Device.";
    return;
  }
  const { kind, target } = interactionTarget();
  if (kind === "breach") {
    const stage = breachRepairStage();
    const progress = Math.floor(stage.progress);
    state.prompt = stage.finalChoice
      ? "Nearby: Hull Breach - press E for weak seal or use Patch Kit"
      : `Nearby: Hull Breach - ${stage.label} ${progress}% - press E or use panel controls`;
    return;
  }
  if (kind === "weakSeal") {
    state.prompt = countItemInSlots(activeCrewInventory(), "patch_kit") > 0
      ? "Standing on Weak Seal - press E to patch with carried Patch Kit"
      : "Standing on Weak Seal - no Patch Kit in inventory";
    return;
  }
  if (kind === "fire") {
    const spread = Math.floor(clamp((target.timer ?? 0) / FIRE_SPREAD_INTERVAL, 0, 1) * 100);
    state.prompt = target.beingExtinguished
      ? "Nearby: Fire - extinguishing"
      : `Nearby: Fire - press E to extinguish - spread ${spread}%`;
    return;
  }
  if (kind === "storage") {
    state.prompt = `Nearby: ${target.label} - press E`;
    return;
  }
  if (kind === "bulkhead") {
    state.prompt = `${target.bulkhead.label} - [E] ${bulkheadActionLabel(target.bulkhead)}`;
    return;
  }
  const system = target;
  state.prompt = system
    ? systemHealth(system.key) <= 0
      ? `Nearby: ${systemRepairLabel(system)} - press E to repair`
      : system.kind === "heal"
        ? effectivePowerLevel("medbay") > 0
          ? "Nearby: Med Device - press E to heal living crew"
          : "Nearby: Med Device - needs power for healing and auto-revive"
      : `Nearby: ${system.label} - press E`
    : "";
}

function roomHazardSummary(roomName) {
  const fireCount = state.fires.filter((fire) => fire.room === roomName).length;
  const breached = state.breach?.room === roomName;
  if (breached && fireCount) return `Breach, ${fireCount} fire`;
  if (breached) return "Breach";
  if (fireCount) return `${fireCount} fire`;
  return "Stable";
}

function popupStyle(id) {
  const attr = `data-popup-id="${id}"`;
  const pos = state.popupPositions?.[id];
  if (!pos) return attr;
  const clamped = clampPopupPosition(pos.x, pos.y, null, popupFallbackSize(id));
  state.popupPositions[id] = clamped;
  return `${attr} style="left:${Math.round(clamped.x)}px; top:${Math.round(clamped.y)}px; right:auto; bottom:auto; transform:none"`;
}

function draggableHeader(id, label, detail = "", closeCommand = "") {
  const closeButton = closeCommand
    ? `<button class="popup-close command" data-command="${closeCommand}" ${tooltipAttr(`Close ${label}`)}>X</button>`
    : "";
  const lesson = currentShipDrill();
  const note = lesson?.panel === id && !state.paused ? `<p class="drill-note">${shipDrillHint(lesson)}</p>` : "";
  return `<div class="mini-header drag-handle${closeButton ? " with-close" : ""}" data-popup-handle="${id}"><span>${label}</span><span class="mini-header-actions">${detail ? `<small>${detail}</small>` : ""}${closeButton}</span></div>${note}`;
}

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function tooltipAttr(text) {
  const safe = escapeAttr(text);
  return `title="${safe}" aria-label="${safe}"`;
}

function commandTooltip(command, element = null) {
  const staticTips = {
    start: "Singleplayer - start the run.",
    "keep-flying": "Keep Flying - continue this run with Debug Fly Everywhere enabled.",
    "story-start": "Start Game - open the cinematic intro.",
    "story-begin": "Continue - close the cinematic.",
    "story-next": "Next - continue the briefing.",
    "story-prev": "Back - return to the previous briefing slide.",
    "story-skip": "Skip - close the cinematic.",
    "show-intro": "Show Intro - replay the cinematic, then return to pause.",
    "show-tutorial": "Replay Tutorial - restart the run with hands-on training after confirmation.",
    "show-legacy-tutorial": "Show the original text-only tutorial without restarting.",
    "skip-ship-drill": "Leave practice and start with the normal ship and supplies.",
    "tutorial-next": "Next - continue the tutorial.",
    "tutorial-prev": "Back - return to the previous tutorial step.",
    "tutorial-skip": "Skip - close the tutorial.",
    "shop-repair": "Repair Hull - spend 3 Scrap to restore 15 Hull.",
    restart: "Restart - reset the current run and return to crew selection.",
    resume: "Resume - return to real-time control.",
    "mode-menu": "Mode Menu - return to the title crew selection.",
    options: "Options - open or close sound and display settings.",
    debug: "Debug - open test tools.",
    "debug-close": "Back - return to the pause menu.",
    credits: "Credits - show creators, tools, music, and references.",
    "credits-close": "Back - return to the pause menu.",
    sound: "Sound - toggle all audio playback.",
    fullscreen: "Fullscreen - toggle browser fullscreen.",
    use: "Use - interact with the nearest system, crate, fire, or hull breach. Med Device needs power, heals living crew, and auto-revives down crew.",
    fire: "Fire - shoot the current enemy when weapon charge is full.",
    galaxy: "Galaxy Map - open or close jump choices.",
    "galaxy-close": "Close - close the Galaxy Map.",
    "galaxy-cancel-destination": "Cancel - clear the destination and stay on the map.",
    "galaxy-confirm-jump": "Confirm Jump - travel to the selected destination.",
    "galaxy-event-open": "Event - reopen the unresolved lane event at this route.",
    "galaxy-event-close": "Close - minimize this lane event. You can reopen it before jumping away.",
    inventory: "Inventory - open or close the active crew inventory.",
    "storage-close": "Close - close the Workshop Storage crate.",
    "processor-load": "Load - move one Scrap into the Processor Machine Bay.",
    "processor-start": "Craft Metal - queue 1 Metal from Scrap.",
    "processor-unload": "Unload - move ready Metal back to the character pack.",
    "processor-power": "Power Toggle - turn Processor auto-processing on or off.",
    "processor-unlimited": "Unlimited - process Scrap into Metal until aborted, output blocks, or Scrap runs out.",
    "processor-abort": "Abort - cancel the current Processor order and stop the active cycle.",
    "craft-kit": "Craft Patch Kit - queue one Patch Kit at the Processor. Cost: 1 Metal.",
    "craft-kit-unlimited": "Unlimited - craft Patch Kits from Processor Metal until aborted or Metal runs out.",
    "craft-kit-abort": "Abort - cancel the current Craft Patch Kit order and stop the active cycle.",
    processor: "Close - close the Processor popup.",
    crafting: "Close - close the Research popup.",
    "craft-parts": "Parts - craft repair parts from available materials.",
    "research-fire": "Fire-Retardant Insulation - spend Accord Research Data to install fire protection. Effect: halves fire oxygen drain and system damage.",
    "isolate-breach": "Isolate - close linked bulkheads around the breached room.",
    "breach-align": "Align - press E when the marker is inside the green zone. Hold Space to speed the marker. Engineers repair permanently at 100%.",
    "breach-clamp": "Clamp - lock the highlighted clamp around the breach. Wrong clamps give feedback.",
    "breach-weld": "Weld - Engineers permanently repair at 100%. Other crew seal the breach and then choose a finish.",
    "breach-seal-only": "Seal Only - closes the breach but leaves a weak seal with 50% higher reopen weight.",
    "breach-patch-kit": "Use Patch Kit - consumes one carried Patch Kit and permanently repairs the breach.",
    "seal-breach": "Route - move the active crew toward the hull breach.",
    "patch-hull": "Patch Hull - spend one Patch Kit to apply emergency hull repair near an active breach.",
    "patch-hull-carried": "Patch Hull - spend one carried Patch Kit to restore hull integrity.",
    "close-bulkheads": "Lock Down - close all bulkheads.",
    "open-bulkheads": "Open All - open every bulkhead.",
    "auto-fire": "Auto-fire - weapons fire automatically after charge and delay are ready.",
    evasive: "Evasive - charge an evasive maneuver, then raise dodge for 2 minutes.",
    "power-close": "Close - close Pilot Power menu.",
    small: "Small enemy - debug spawn a standard raider.",
    heavy: "Heavy enemy - debug spawn a heavy raider with breach warning.",
    "test-breach": "Test hull breach - debug spawn a hull breach.",
  };
  if (staticTips[command]) return staticTips[command];
  if (command.startsWith("enemy:")) {
    const enemy = enemyTypeDefs[command.slice(6)];
    return enemy ? `${enemy.label} - debug spawn this enemy type.` : "Enemy - debug spawn this enemy type.";
  }
  if (command.startsWith("breach-clamp:")) return "Clamp - click the highlighted clamp. Wrong clamps do not advance.";
  if (command.startsWith("crew:")) {
    const index = Number.parseInt(command.slice(5), 10);
    const role = crewRoles[index];
    return role ? `${role.name} - ${role.role}: ${role.skill}` : "Select crew role.";
  }
  if (command.startsWith("bulkhead:")) return "Bulkhead - toggle this room connection open or sealed.";
  if (command.startsWith("crate-select:")) return "Crate Tab - inspect this Workshop Storage crate.";
  if (command.startsWith("transfer-storage:")) return `Store ${inventoryItemLabel(command.slice(17))} - move one item into Workshop Storage.`;
  if (command.startsWith("pull-storage:")) return `Pull ${inventoryItemLabel(command.slice(13))} - move one item to the character pack.`;
  if (command.startsWith("processor-queue:")) return `Craft Metal ${command.slice(16)} - add this many Metal to the Processor order.`;
  if (command.startsWith("craft-kit-queue:")) return `Craft Patch Kit ${command.slice(16)} - add this many Patch Kits to the Processor order.`;
  if (command.startsWith("research:")) {
    const def = UPGRADE_DEF_BY_ID[command.slice(9)];
    return def ? `${def.label} - ${def.description} Cost: ${def.costResearchData} Accord Research Data. Research time: ${def.duration} seconds.` : "Research - unknown upgrade.";
  }
  if (command.startsWith("power:")) {
    const [, key, direction] = command.split(":");
    return `${direction === "up" ? "Increase" : "Decrease"} ${key} power allocation.`;
  }
  if (command === "galaxy-debug-fly") return state.galaxyDebugFlyEverywhere ? "Debug Fly Everywhere - disable debug route override." : "Debug Fly Everywhere - enable debug route override.";
  if (command.startsWith("galaxy-node:")) return element?.getAttribute("title") || "Jump Node - select this destination.";
  if (command.startsWith("galaxy-event-choice:")) {
    const choice = state.galaxyEvent?.choices?.find((entry) => entry.id === command.slice(20));
    return choice ? `${choice.label} - ${choice.hint}` : "Event Choice - resolve this lane event.";
  }
  if (command.startsWith("shop-tab:")) return `${command.endsWith("sell") ? "Sell" : "Buy"} - switch station market tab.`;
  if (command.startsWith("shop-buy:")) {
    const item = command.slice(9);
    const entry = SHOP_ITEM_BY_ID[item];
    return entry ? `Buy ${inventoryItemLabel(item)} - costs ${entry.buy} Scrap.` : "Shop Buy - buy station stock.";
  }
  if (command.startsWith("shop-sell:")) {
    const item = command.slice(10);
    const entry = SHOP_ITEM_BY_ID[item];
    return entry ? `Sell ${inventoryItemLabel(item)} - receive ${entry.sell} Scrap.` : "Shop Sell - sell an item.";
  }
  if (command === "shop-open") return "Shop - reopen the station market at the current node.";
  if (command === "shop-close") return "Shop - close the market window. You can reopen it before jumping away.";
  if (command.startsWith("music-vol:")) return command.endsWith("up") ? "Music Volume - increase music level." : "Music Volume - decrease music level.";
  if (command.startsWith("sfx-vol:")) return command.endsWith("up") ? "SFX Volume - increase effects level." : "SFX Volume - decrease effects level.";
  if (command.startsWith("zoom:")) return command.endsWith("up") ? "Game Zoom - zoom the ship and world in." : "Game Zoom - zoom the ship and world out.";
  if (command.startsWith("ui-scale:")) return command.endsWith("up") ? "UI Scale - make HUD and menus larger." : "UI Scale - make HUD and menus smaller.";
  if (command === "zoom-reset") return "Game Zoom Reset - restore default world zoom.";
  if (command === "ui-scale-reset") return "UI Scale Reset - restore default HUD size.";
  if (command === "music-mute") return "Music Mute - mute or restore music volume.";
  if (command === "sfx-mute") return "SFX Mute - mute or restore effects volume.";
  return "";
}

function applyHudTooltips() {
  hud.querySelectorAll("[data-command]").forEach((element) => {
    const command = element.getAttribute("data-command") || "";
    const tip = commandTooltip(command, element);
    if (!tip) return;
    if (!element.getAttribute("title")) element.setAttribute("title", tip);
    if (!element.getAttribute("aria-label")) element.setAttribute("aria-label", tip);
  });
  hud.querySelectorAll(".meter").forEach((element) => {
    const label = element.querySelector(".meter-label span:first-child")?.textContent?.trim();
    const value = element.querySelector(".meter-label span:last-child")?.textContent?.trim();
    if (!label || element.getAttribute("title")) return;
    element.setAttribute("title", `${label} status - ${value}`);
  });
}

function popupFallbackSize(id) {
  const maxWidth = Math.max(240, uiViewportWidth() - 16);
  const maxHeight = Math.max(180, uiViewportHeight() - 16);
  const sizes = {
    breach: { width: 320, height: 190 },
    galaxy: { width: 460, height: 520 },
    galaxy_event: { width: 560, height: 420 },
    galaxy_shop: { width: 620, height: 430 },
    power: { width: 300, height: 280 },
    processor: { width: 430, height: 270 },
    crafting: { width: 430, height: 330 },
    inventory: { width: 390, height: Math.min(620, uiViewportHeight() - 128) },
    storage_crate: { width: 430, height: 430 },
  };
  const size = sizes[id] ?? { width: 280, height: 220 };
  return {
    width: Math.min(size.width, maxWidth),
    height: Math.min(size.height, maxHeight),
  };
}

function clampPopupPosition(x, y, panel, fallbackSize = null) {
  const rect = panel?.getBoundingClientRect?.();
  const width = rect?.width ? rect.width / uiScale : fallbackSize?.width || 280;
  const height = rect?.height ? rect.height / uiScale : fallbackSize?.height || 220;
  const margin = 8;
  return {
    x: clamp(x, margin, Math.max(margin, uiViewportWidth() - width - margin)),
    y: clamp(y, margin, Math.max(margin, uiViewportHeight() - height - margin)),
  };
}

function clampOpenPopupsToViewport() {
  if (!hud || !state?.popupPositions) return;
  hud.querySelectorAll("[data-popup-id]").forEach((panel) => {
    const id = panel.getAttribute("data-popup-id");
    const pos = state.popupPositions[id];
    if (!id || !pos) return;
    const clamped = clampPopupPosition(pos.x, pos.y, panel, popupFallbackSize(id));
    state.popupPositions[id] = clamped;
    panel.style.left = `${Math.round(clamped.x)}px`;
    panel.style.top = `${Math.round(clamped.y)}px`;
    panel.style.right = "auto";
    panel.style.bottom = "auto";
    panel.style.transform = "none";
  });
}

function atlasCssFrame(sheetUrl, frame, frameSize, columns = 1, displaySize = frameSize) {
  const x = (frame % columns) * displaySize;
  const y = Math.floor(frame / columns) * displaySize;
  return `background-image:url('${sheetUrl}'); background-position:-${x}px -${y}px; background-size:${columns * displaySize}px auto`;
}

function renderBreachRigPreview(roomState) {
  if (!state.breach) return "";
  const severityFrame = breachSeverityFrame(state.breach.severity);
  const stateFrame = state.breach.weld > 0
    ? FRAME.breach.sealed
    : state.breach.patched
      ? FRAME.breach.patched
      : severityFrame;
  const clampCount = state.breach.clamps;
  const lockedClamps = state.breach.lockedClamps ?? [];
  const nextClamp = nextRequiredClamp();
  const clampStage = false;
  const stage = state.breach.finalChoice ? "FINISH" : state.breach.alignment < 100 ? "ALIGN" : "SEAL";
  const pressure = Math.floor(roomState.pressure);
  return `
    <div class="breach-rig-preview severity-${state.breach.severity}">
      <div class="breach-target">
        <span class="breach-state-sprite" style="${atlasCssFrame("/assets/graphics/hull_breach_states_64.png", stateFrame, 64, 6, 72)}"></span>
        ${[0, 1, 2, 3].map((index) => {
          const locked = lockedClamps.includes(index) || (!lockedClamps.length && index < clampCount) || clampCount >= 4;
          const highlighted = clampStage && index === nextClamp;
          const frame = locked ? FRAME.breachClamps.locked : state.breach.patched ? FRAME.breachClamps.patch : FRAME.breachClamps.open;
          const disabled = locked || !clampStage ? " disabled" : "";
          return `<button class="breach-clamp clamp-${index} ${locked ? "locked" : ""} ${highlighted ? "next" : ""}" data-command="breach-clamp:${index}"${disabled} ${tooltipAttr(highlighted ? "Clamp - click the highlighted clamp to lock it." : "Clamp - wrong clamp gives feedback; lock the highlighted one.")} style="${atlasCssFrame("/assets/graphics/hull_breach_clamps_32.png", frame, 32, 4, 24)}"></button>`;
        }).join("")}
      </div>
      <div class="breach-readout">
        <span>${stage}</span>
        <strong>${pressure}% pressure</strong>
      </div>
    </div>`;
}

function renderBreachAlignGame() {
  const breach = state.breach;
  if (!breach || breach.alignment >= 100 || breach.finalChoice) return "";
  const width = alignTargetWidth(breach);
  const targetLeft = clamp((breach.alignTarget ?? 0.5) - width / 2, 0, 1 - width) * 100;
  const cursor = clamp(breach.alignCursor ?? 0.5, 0, 1) * 100;
  const feedbackClass = breach.alignFeedbackTimer > 0 ? ` ${breach.alignFeedback}` : "";
  const feedbackText = breach.alignFeedbackTimer > 0 ? breach.alignFeedbackText : "Time the marker inside the green zone. Hold Space to speed it up.";
  const engineerHint = currentCrew().key === "engineer" ? "Engineer advantage: wider zone and slower marker." : "Engineer gets a wider zone and slower marker.";
  return `
    <div class="breach-align-game${feedbackClass}" ${tooltipAttr(`Align - time the marker inside the safe zone. Hold Space to speed the marker. ${engineerHint}`)}>
      <div class="breach-mini-title"><span>Alignment</span><strong>${Math.floor(breach.alignment)}%</strong></div>
      <div class="align-track">
        <span class="align-zone" style="left:${targetLeft.toFixed(2)}%; width:${(width * 100).toFixed(2)}%"></span>
        <span class="align-marker" style="left:${cursor.toFixed(2)}%"></span>
      </div>
      <div class="breach-feedback">${feedbackText}</div>
    </div>`;
}

function renderBreachClampGame() {
  const breach = state.breach;
  if (!breach || breach.alignment < 100 || breach.clamps >= 4 || breach.finalChoice) return "";
  const nextClamp = nextRequiredClamp();
  const feedbackClass = breach.clampFeedbackTimer > 0 ? ` ${breach.clampFeedback}` : "";
  const feedbackText = breach.clampFeedbackTimer > 0 ? breach.clampFeedbackText : `Click highlighted clamp ${breach.clamps + 1}/4.`;
  return `
    <div class="breach-clamp-game${feedbackClass}" ${tooltipAttr("Clamp - lock highlighted clamps around the breach. Wrong clamps do not advance; Engineers absorb the mistake better.")}>
      <div class="breach-mini-title"><span>Clamp sequence</span><strong>${breach.clamps}/4</strong></div>
      <div class="breach-feedback">Next clamp: ${nextClamp + 1}. ${feedbackText}</div>
    </div>`;
}

function renderBreachActionStrip() {
  if (!state.breach) return "";
  const stage = breachRepairStage();
  const roomState = getRoomState(state.breach.room);
  const near = isNearActiveBreach();
  const busy = state.task?.type === "breach";
  const command = !near
    ? "seal-breach"
    : stage.finalChoice
      ? "breach-seal-only"
      : "breach-align";
  const disabled = near && busy ? " disabled" : "";
  const actionLabel = near
    ? stage.finalChoice ? "Seal Only" : busy ? "Working" : stage.shortLabel
    : "Route";
  return `
    <span class="breach-alert ${stage.finalChoice ? "blocked" : ""}">
      <span>Breach ${state.breach.room}</span>
      <strong>${stage.shortLabel} ${Math.floor(stage.progress)}% | P ${Math.floor(roomState.pressure)}%</strong>
      <button class="command compact" data-command="${command}"${disabled}>${actionLabel}</button>
    </span>`;
}

function renderBreachPanel() {
  if (!state.breach || state.mode !== "playing" || !isNearActiveBreach()) return "";
  const stage = breachRepairStage();
  const finalChoice = stage.finalChoice;
  const carriedPatchKits = countItemInSlots(activeCrewInventory(), "patch_kit");
  const canAlign = !finalChoice && state.breach.alignment < 100;
  const roomState = getRoomState(state.breach.room);
  const statusLabel = finalChoice ? "Patch seated - choose finish" : state.breach.reopenedWeakSeal ? "Weak seal reopened" : "Active breach";
  const breachInstructions = finalChoice
    ? `<div class="breach-final-choice" ${tooltipAttr("Patch finish - pressing E or Seal Only closes the breach with a weak seal and 50% higher reopen weight. Use Patch Kit consumes a carried kit and repairs it permanently.")}>
        <strong>Patch finish</strong>
        <span>Press E / Seal Only to close with a weak seal: 50% higher reopen chance.</span>
        <span>Use Patch Kit consumes a carried kit for permanent repair.</span>
      </div>`
    : `<div class="breach-instructions" ${tooltipAttr("Align - press E when the marker is inside the green zone. Hold Space to speed the marker.")}>
        <strong>Repair check</strong>
        <span>Press E on green. Hold Space to speed the marker.</span>
        <span>Engineer repairs permanently at 100%. Other crew can only repair permanently with a carried Patch Kit.</span>
      </div>`;
  const finalChoiceNote = finalChoice
    ? ""
    : "";
  const linkedBulkheads = connectedBulkheads(state.breach.room)
    .map((bulkhead) => `${bulkhead.label}: ${bulkheadIsClosed(bulkhead) ? "sealed" : "open"}`)
    .join("<br>");
  return `
    <section class="panel breach-panel mini-console" ${popupStyle("breach")}>
      ${draggableHeader("breach", "Hull Breach", state.breach.room)}
      ${renderBreachRigPreview(roomState)}
      <div class="diagnostic-grid" ${tooltipAttr(`Hull Breach - ${state.breach.severity}. Press E when the marker is inside the green zone. Pressure ${Math.floor(roomState.pressure)}%, oxygen ${Math.floor(roomState.oxygen)}%.`)}>
        <span>Pressure</span><strong>${Math.floor(roomState.pressure)}%</strong>
        <span>Oxygen</span><strong>${Math.floor(roomState.oxygen)}%</strong>
        <span>Severity</span><strong>${state.breach.severity}</strong>
        <span>Alignment</span><strong>${Math.floor(state.breach.alignment)}%</strong>
        <span>Status</span><strong>${statusLabel}</strong>
        <span>Next Step</span><strong>${stage.label}</strong>
        <span>Carried Kits</span><strong>${carriedPatchKits}</strong>
      </div>
      ${breachInstructions}
      <div class="breach-minigame">
        ${renderBreachAlignGame()}
      </div>
      ${finalChoiceNote}
      <div class="subtle">${linkedBulkheads || "No linked bulkheads."}</div>
      <div class="command-row">
        <button class="command" data-command="isolate-breach">Isolate</button>
        ${finalChoice
          ? `<button class="command" data-command="breach-seal-only" ${tooltipAttr("Seal Only - closes the breach now, restores the room, but leaves a weak seal with 50% higher reopen weight.")}>Seal Only (E)</button>
             <button class="command" data-command="breach-patch-kit"${carriedPatchKits > 0 ? "" : " disabled"} ${tooltipAttr("Use Patch Kit - consumes one carried Patch Kit and permanently repairs this breach.")}>Use Patch Kit</button>`
          : `<button class="command" data-command="breach-align"${canAlign ? "" : " disabled"}>Align</button>`}
        <button class="command" data-command="seal-breach">Route</button>
        <button class="command" data-command="inventory">Inventory</button>
      </div>
    </section>`;
}

function renderGalaxyPanel() {
  if (!state.galaxyOpen || state.mode !== "playing") return "";
  const firstJump = firstJumpGuideActive();
  const destination = galaxyDestination(state.galaxyDestinationId);
  const nodesById = new Map(state.galaxy.nodes.map((node) => [node.id, node]));
  const edges = (state.galaxy.edges ?? [])
    .map((edge) => {
      const from = nodesById.get(edge.from);
      const to = nodesById.get(edge.to);
      if (!from || !to) return "";
      const status = galaxyEdgeStatus(from, to);
      return `<line class="galaxy-edge ${status}" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" />`;
    })
    .join("");
  const nodes = state.galaxy.nodes
    .map((node) => {
      const revealDanger = galaxyHiddenDangerRevealed(node);
      const infoVisible = galaxyNodeInfoVisible(node);
      const displayLabel = galaxyNodeDisplayLabel(node);
      const selectableByDebug = galaxyDebugFlyEverywhereActive() && node.status !== "visited";
      const disabled = !selectableByDebug && (node.status !== "available" || !isGalaxyNodeReachable(state.galaxy.current, node.id));
      const selected = destination?.id === node.id;
      const tooltip = galaxyNodeTooltip(node);
      return `
      <button class="galaxy-node ${node.status} ${node.type} ${infoVisible ? "" : "unknown"} ${selectableByDebug ? "debug-open" : ""} ${node.id === state.galaxy.current ? "current" : ""} ${selected ? "selected" : ""}" style="--node-x:${node.x}%;--node-y:${node.y}%" data-command="galaxy-node:${node.id}" aria-pressed="${selected}" ${disabled ? "disabled" : ""} ${tooltipAttr(tooltip)}>
        <span class="galaxy-node-ring" aria-hidden="true"><span class="galaxy-node-icon"></span>${revealDanger ? `<span class="galaxy-danger-badge">!</span>` : ""}</span>
        <span class="node-main">
          <strong>${displayLabel}</strong>
        </span>
      </button>`;
    })
    .join("");
  return `
    <section class="panel galaxy-panel ${firstJump ? "first-jump-map" : ""} ${state.galaxyRouteBlockedFlash > 0 ? "blocked-flash" : ""}" ${popupStyle("galaxy")}>
      ${draggableHeader("galaxy", "Galaxy Map", "", "galaxy-close")}
      <div class="galaxy-route-meta">
        <span>${state.galaxy.sector}</span>
        ${firstJump ? `<span class="first-jump-hint">${firstJumpHint()}</span>` : ""}
        ${currentShipDrill() && !state.paused ? '<span class="first-jump-hint">Confirming ends practice and launches with standard supplies.</span>' : ""}
        <strong>${state.galaxy.lastChoice || "Start"}</strong>
      </div>
      <div class="galaxy-debug-controls">
        <button class="command galaxy-debug-toggle ${galaxyDebugFlyEverywhereActive() ? "active" : ""}" data-command="galaxy-debug-fly">
          Debug Fly Everywhere ${galaxyDebugFlyEverywhereActive() ? "On" : "Off"}
        </button>
      </div>
      <div class="galaxy-map-scroll" role="region" aria-label="Galaxy map" tabindex="0">
        <div class="galaxy-map">
          <div class="galaxy-map-plot">
            <svg class="galaxy-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>
            ${nodes}
          </div>
        </div>
      </div>
      <div class="galaxy-route-actions">
        <span class="galaxy-destination" aria-live="polite">${destination ? `Destination: <strong>${escapeAttr(destination.label)}</strong>` : "No destination selected"}</span>
        <div class="command-row">
          ${destination ? '<button class="command" data-command="galaxy-cancel-destination">Cancel</button>' : '<button class="command" data-command="galaxy-close">Close</button>'}
          <button class="command${destination ? " active" : ""}" data-command="galaxy-confirm-jump"${destination && !state.paused ? "" : " disabled"}>Confirm Jump</button>
        </div>
      </div>
    </section>`;
}

function galaxyNodeInfoVisible(node) {
  return Boolean(
    galaxyDebugFlyEverywhereActive()
    || upgradeUnlocked("familiarRoute")
    || node.status === "visited"
    || node.status === "available"
    || node.id === state.galaxy.current,
  );
}

function galaxyNodeDisplayLabel(node) {
  if (galaxyNodeInfoVisible(node)) return node.label;
  if (node.type === "boss") return "Sector Exit";
  return "Unknown";
}

function galaxyNodeTooltip(node) {
  if (!galaxyNodeInfoVisible(node)) return node.type === "boss" ? "Unscanned sector exit." : "Unscanned route.";
  const revealDanger = galaxyHiddenDangerRevealed(node);
  return `${node.label} - ${node.detail}${revealDanger ? ` Hidden danger: ${node.hiddenDanger}.` : ""}`;
}

function galaxyHiddenDangerRevealed(node) {
  return Boolean(
    upgradeUnlocked("familiarRoute")
    && node.status === "available"
    && node.hiddenDanger
    && node.hiddenDanger !== "No hidden danger",
  );
}

function galaxyEdgeStatus(from, to) {
  if (from.status === "visited" && to.status === "visited") return "visited";
  if (from.status === "visited" && to.status === "available") return "available";
  return "locked";
}

function galaxyChoiceResourceState(choice) {
  const requirements = choice.requirements?.length
    ? choice.requirements
    : choice.costItem && choice.costAmount
      ? [{ item: choice.costItem, amount: choice.costAmount }]
      : [];
  if (!requirements.length) return { hasResources: true, label: "", hardBlocked: false };
  const hasResources = requirements.every((requirement) => canPayItem(requirement.item, requirement.amount));
  const label = requirements.map((requirement) => `${requirement.amount} ${inventoryItemLabel(requirement.item)}`).join(", ");
  return {
    hasResources,
    label: hasResources ? `Cost ${label}` : `Need ${label}`,
    hardBlocked: !hasResources && !choice.shortAllowed,
  };
}

function renderGalaxyEventPanel() {
  const event = state.galaxyEvent;
  if (!event?.open || state.mode !== "playing") return "";
  const choices = event.choices
    .map((choice) => {
      const tooltip = `${choice.label} - ${choice.hint}`;
      const resourceState = galaxyChoiceResourceState(choice);
      const resourceLine = resourceState.label ? `<small class="choice-resource">${resourceState.label}</small>` : "";
      return `
        <button class="command galaxy-event-choice ${resourceState.hasResources ? "" : "resource-short"}" data-command="galaxy-event-choice:${choice.id}" ${resourceState.hardBlocked ? "disabled" : ""} ${tooltipAttr(tooltip)}>
          <strong>${choice.label}</strong>
          <span>${choice.text}</span>
          <small>${choice.hint}</small>
          ${resourceLine}
        </button>`;
    })
    .join("");
  return `
    <section class="panel galaxy-event-panel" ${popupStyle("galaxy_event")}>
      ${draggableHeader("galaxy_event", event.title, "Lane Event", "galaxy-event-close")}
      <div class="galaxy-event-body">${event.body}</div>
      <div class="galaxy-event-choices">${choices}</div>
    </section>`;
}

function renderGalaxyShopPanel() {
  const shop = state.galaxyShop;
  if (!shop?.open || state.mode !== "playing") return "";
  const tab = shop.tab === "sell" ? "sell" : "buy";
  const canRepairHull = state.hull < 100 && canPayItem("scrap", 3);
  const repairTooltip = state.hull >= 100
    ? "Repair Hull - hull already stable."
    : `Repair Hull - costs 3 Scrap to restore 15 Hull. Current hull ${Math.ceil(state.hull)}%.`;
  const rows = SHOP_ITEMS.map((entry) => {
    const item = entry.item;
    const stock = shop.stock?.[item] ?? 0;
    const owned = countInventoryItem(item);
    const canBuy = stock > 0 && canPayItem("scrap", entry.buy);
    const canSell = owned > 0;
    const disabled = tab === "buy" ? !canBuy : !canSell;
    const command = tab === "buy" ? `shop-buy:${item}` : `shop-sell:${item}`;
    const price = tab === "buy" ? entry.buy : entry.sell;
    const actionLabel = tab === "buy" ? "Buy" : "Sell";
    const tooltip = `${inventoryItemLabel(item)} - owned ${owned}, station stock ${stock}. Buy ${entry.buy} Scrap, sell ${entry.sell} Scrap.`;
    return `
      <div class="shop-row" ${tooltipAttr(tooltip)}>
        <div class="shop-item">
          ${inventoryIconMarkup(item, 28)}
          <span><strong>${inventoryItemLabel(item)}</strong><small>Owned ${owned} | Stock ${stock}</small></span>
        </div>
        <span class="shop-price">Buy ${entry.buy}</span>
        <span class="shop-price">Sell ${entry.sell}</span>
        <button class="command" data-command="${command}" ${disabled ? "disabled" : ""}>${actionLabel} ${price}</button>
      </div>`;
  }).join("");
  return `
    <section class="panel galaxy-shop-panel mini-console" ${popupStyle("galaxy_shop")}>
      ${draggableHeader("galaxy_shop", "Shop & Repair", `${state.scrap} Scrap`, "shop-close")}
      <div class="shop-tabs">
        <button class="command ${tab === "buy" ? "active" : ""}" data-command="shop-tab:buy">Buy</button>
        <button class="command ${tab === "sell" ? "active" : ""}" data-command="shop-tab:sell">Sell</button>
      </div>
      <div class="shop-repair" ${tooltipAttr(repairTooltip)}>
        <div>
          <strong>Repair Hull</strong>
          <small>Costs 3 Scrap | +15 Hull</small>
        </div>
        <span class="shop-price">Hull ${Math.ceil(state.hull)}%</span>
        <button class="command" data-command="shop-repair" ${canRepairHull ? "" : "disabled"}>Repair Hull</button>
      </div>
      <div class="shop-ledger">${rows}</div>
      <div class="subtle">Scrap is station currency. Process Scrap into Metal at the Scrap Processor, then craft Patch Kits with Metal.</div>
      <div class="command-row">
        <button class="command" data-command="shop-close">Close</button>
      </div>
    </section>`;
}

function renderPowerPanel() {
  if (!state.powerOpen || state.mode !== "playing") return "";
  const pilotReady = systemReadyForUse("pilot");
  const enginesReady = systemReadyForUse("engines");
  const output = reactorOutput();
  const used = powerUsed();
  const projectedUsed = projectedPowerUsed();
  const spare = Math.max(0, output - projectedUsed);
  const activeSwitch = state.powerTransferActive;
  const queuedSwitches = state.powerTransferQueue?.length ?? 0;
  const totalSwitchTime = powerTransferTotalRemainingTime();
  const switchLine = activeSwitch
    ? `Switching ${powerTransferSystemLabel(activeSwitch)} ${totalSwitchTime.toFixed(1)}s total${queuedSwitches ? ` | Queue ${queuedSwitches}` : ""}`
    : queuedSwitches
      ? `Power switch queue ${queuedSwitches} | ${totalSwitchTime.toFixed(1)}s total`
      : `Switch speed ${powerTransferDurationForCrew()}s`;
  const boostLine = [
    state.reactorBoostTimer > 0 ? `Reactor +${activeReactorBoostBonus()} ${Math.ceil(state.reactorBoostTimer)}s` : "",
    state.shieldBoostTimer > 0 ? `Shields +${activeShieldBoostBonus()} ${Math.ceil(state.shieldBoostTimer)}s` : "",
    state.engineBoostTimer > 0 ? `Engines +${activeEngineBoostBonus()} ${Math.ceil(state.engineBoostTimer)}s` : "",
    state.power.evasiveTimer > 0 ? `Evasive +${Math.round(activeEvasiveDodgeBonus() * 100)}% ${Math.ceil(state.power.evasiveTimer)}s` : "",
  ].filter(Boolean).join(" | ");
  const systemsRows = POWER_SYSTEM_KEYS.map((key) => {
    const label = POWER_SYSTEM_LABELS[key];
    const base = state.power[key] ?? 0;
    const projected = projectedPowerLevel(key);
    const pending = projected - base;
    const bonus = Math.max(0, powerLevel(key) - base);
    const activeForRow = activeSwitch?.key === key ? activeSwitch : null;
    const direction = activeForRow?.delta ?? Math.sign(pending);
    const activeTarget = activeForRow ? clamp(base + activeForRow.delta, 0, output) : projected;
    const progress = activeForRow ? powerTransferProgress(activeForRow) : 0;
    const valueLabel = `${base}${pending ? `<small>→${activeTarget}</small>` : ""}${bonus ? `<small>+${bonus}</small>` : ""}`;
    const meterClasses = [
      "power-value",
      "power-transfer-meter",
      pending ? "has-pending" : "is-idle",
      activeForRow ? "is-active" : "",
      pending && !activeForRow ? "is-queued" : "",
      direction < 0 ? "is-down" : "is-up",
    ].filter(Boolean).join(" ");
    const meterTooltip = activeForRow
      ? `${label} switching ${direction > 0 ? "up" : "down"}. Total power queue remaining: ${totalSwitchTime.toFixed(1)}s.`
      : pending
        ? `${label} queued ${pending > 0 ? "up" : "down"} to ${projected}.`
        : `${label} power level ${base}.`;
    return `
      <div class="power-row">
        <span>${label}</span>
        <button class="command" data-command="power:${key}:down"${projected <= 0 || !pilotReady ? " disabled" : ""}>-</button>
        <strong class="${meterClasses}" style="--transfer-progress:${(progress * 100).toFixed(1)}%" ${tooltipAttr(meterTooltip)}>
          <span class="power-transfer-track" aria-hidden="true"><span class="power-transfer-fill"></span></span>
          <span class="power-transfer-label">${valueLabel}</span>
        </strong>
        <button class="command" data-command="power:${key}:up"${spare <= 0 || projected >= output || !pilotReady ? " disabled" : ""}>+</button>
      </div>`;
  }).join("");
  const installed = installedUpgrades();
  const installedUpgradeList = installed.length
    ? installed.map((def) => `<span class="upgrade-chip" tabindex="0" ${tooltipAttr(`${def.label} - ${def.description}`)}>${def.label}</span>`).join("")
    : `<span class="subtle">No upgrades installed.</span>`;
  const repairNote = !pilotReady ? ` | Pilot Console repair required ${Math.floor(systemHealth("pilot"))}%` : "";
  return `
    <section class="panel power-panel mini-console" ${popupStyle("power")}>
      ${draggableHeader("power", "Pilot Power", `${used}/${output}`, "power-close")}
      <div class="subtle">Allocated ${used}/${output} reactor output | Planned ${projectedUsed}/${output} | Spare ${spare}${boostLine ? ` | ${boostLine}` : ""}${repairNote}</div>
      <div class="subtle">${switchLine}</div>
      <div class="power-list">${systemsRows}</div>
      <div class="installed-upgrades">
        <div class="mini-header inline"><span>Installed Upgrades</span><small>${installed.length}/${UPGRADE_DEFS.length}</small></div>
        <div class="upgrade-chip-list">${installedUpgradeList}</div>
      </div>
      <div class="command-row">
        <button class="command" data-command="auto-fire">${state.autoFire ? "Auto fire is on" : "Auto fire is off"}</button>
        <button class="command" data-command="evasive"${state.task?.type === "evasive" || !pilotReady || !enginesReady ? " disabled" : ""}>Evasive</button>
        <button class="command" data-command="galaxy-event-open" ${!(state.galaxyEvent?.available && state.galaxy?.current === state.galaxyEvent.nodeId && !state.enemy) ? "disabled" : ""}>Event</button>
        <button class="command" data-command="shop-open" ${!(state.galaxyShop?.available && state.galaxy?.current === state.galaxyShop.nodeId && !state.enemy) ? "disabled" : ""}>Shop</button>
        <button class="command${firstJumpGuideActive() ? " first-jump-command" : ""}" data-command="galaxy"${state.enemy ? " disabled" : ""}>Galaxy Map</button>
      </div>
      <div class="subtle">${state.power.evasiveTimer > 0 ? `Evasive active ${state.power.evasiveTimer.toFixed(1)}s | +${Math.round(activeEvasiveDodgeBonus() * 100)}% dodge` : "Evasive raises current dodge by 25%, or 50% with the Pilot."}</div>
    </section>`;
}

function processorStatusLabel() {
  const processor = state.scrapProcessor;
  const inputScrap = countItemInSlots(scrapProcessorInventorySlots(), "scrap");
  if (!systemReadyForUse("scrap_processor")) return `Repair required ${Math.floor(systemHealth("scrap_processor"))}%`;
  if (processor.outputBlocked) return "Machine bay full";
  if (processor.active) return `${processorOrderLabel(processor)} - processing ${Math.floor(processor.progress * 100)}%`;
  if (!processor.powered) return "Machine off";
  if (processorHasOrder(processor) && activeCraftingJob()) return `${processorOrderLabel(processor)} - queued`;
  if (processorHasOrder(processor)) return inputScrap > 0 ? `${processorOrderLabel(processor)} - ready` : `${processorOrderLabel(processor)} - waiting for scrap`;
  return inputScrap > 0 ? "Machine on - no order" : "Machine on - waiting for order";
}

function renderPatchKitCrafterPanel() {
  const crafter = state.patchKitCrafter;
  const processorReady = systemReadyForUse("scrap_processor");
  const kitProgress = Math.floor(crafter.progress * 100);
  const kitStatus = patchKitCrafterStatusLabel();
  const kitDuration = processorCraftDuration(crafter.duration);
  const kitOrderActive = patchKitCrafterHasOrder(crafter) || crafter.active || crafter.progress > 0;
  const kitOrderDetail = crafter.unlimited
    ? "Unlimited"
    : crafter.remaining > 0
      ? `${crafter.remaining} kits left`
      : "No order";
  const activeJob = activeCraftingJob();
  return `
      <div class="patch-kit-crafter">
        <div class="mini-header inline"><span>Craft Patch Kit</span><small>${kitStatus}</small></div>
        <div class="machine-progress" ${tooltipAttr(`Patch Kit - 1 Metal from the Processor Machine Bay becomes 1 Patch Kit in ${kitDuration}s. ${kitStatus}. Only one crafting job runs at once.`)}><div style="width:${kitProgress}%"></div></div>
        <div class="processor-order-status" ${tooltipAttr("Patch Kit order. +1/+5/+10 add finite Patch Kits. Unlimited runs until Abort or Processor Metal runs out.")}>
          <span>Order</span><strong>${kitOrderDetail}</strong>
          <span>Total made</span><strong>${crafter.processed}</strong>
          <span>Cost</span><strong>1 metal each</strong>
        </div>
        <div class="processor-order-row">
          <button class="command" data-command="craft-kit-queue:1"${processorReady ? "" : " disabled"}>+1</button>
          <button class="command" data-command="craft-kit-queue:5"${processorReady ? "" : " disabled"}>+5</button>
          <button class="command" data-command="craft-kit-queue:10"${processorReady ? "" : " disabled"}>+10</button>
          <button class="command ${crafter.unlimited ? "active" : ""}" data-command="craft-kit-unlimited"${processorReady ? "" : " disabled"}>Unlimited</button>
          <button class="command danger" data-command="craft-kit-abort"${kitOrderActive ? "" : " disabled"}>Abort</button>
        </div>
        <div class="subtle">${activeJob && activeJob !== "patch_kit" ? "Queued Patch Kits wait until the active crafting job finishes." : `Queue buttons reserve available Metal into the bay now; missing kits wait for more Metal (${processorMetalCount()} ready).`}</div>
      </div>`;
}

function renderProcessorPanel() {
  const processor = state.scrapProcessor;
  const progress = Math.floor(processor.progress * 100);
  const status = processorStatusLabel();
  const metalDuration = processorCraftDuration(processor.duration);
  const processorReady = systemReadyForUse("scrap_processor");
  const orderActive = processorHasOrder(processor) || processor.active || processor.progress > 0;
  const canQueue = processorReady && processor.powered;
  const orderDetail = processor.unlimited
    ? "Unlimited"
    : processor.remaining > 0
      ? `${processor.remaining} metal left`
      : "No order";
  return `
      <div class="device-panel processor-device">
        <div class="mini-header inline"><span>Craft Metal</span><small>${status}</small></div>
        <div class="machine-progress" ${tooltipAttr(`Craft Metal - each Scrap becomes Metal in ${metalDuration}s. ${status}. Scrap, Metal, and Patch Kits share the 4-slot Machine Bay.`)}><div style="width:${progress}%"></div></div>
      <div class="processor-order-status" ${tooltipAttr("Current Craft Metal order. +1/+5/+10 add finite Metal output goals. Unlimited runs until Abort or no Scrap.")}>
        <span>Order</span><strong>${orderDetail}</strong>
        <span>Total made</span><strong>${processor.processed}</strong>
      </div>
      <div class="processor-order-row">
        <button class="command" data-command="processor-queue:1"${canQueue ? "" : " disabled"}>+1</button>
        <button class="command" data-command="processor-queue:5"${canQueue ? "" : " disabled"}>+5</button>
        <button class="command" data-command="processor-queue:10"${canQueue ? "" : " disabled"}>+10</button>
        <button class="command ${processor.unlimited ? "active" : ""}" data-command="processor-unlimited"${canQueue ? "" : " disabled"}>Unlimited</button>
        <button class="command danger" data-command="processor-abort"${orderActive ? "" : " disabled"}>Abort</button>
      </div>
      <div class="device-slots shared">
        <div>
          <div class="slot-heading"><span>Machine Bay</span><small>Scrap in / Metal + Kits out</small></div>
          ${renderSlotGrid(scrapProcessorInventorySlots(), "processor")}
        </div>
      </div>
      <div class="subtle">Queue buttons reserve available Scrap from the crew now; missing Metal waits for more Scrap in this 4-slot bay.</div>
      ${renderPatchKitCrafterPanel()}
      <div class="inventory-transfer-row">
        <button class="command" data-command="processor-load"${processorReady ? "" : " disabled"}>Load</button>
        <button class="command" data-command="processor-unload">Unload</button>
        <button class="command" data-command="processor-power"${processorReady || processor.powered ? "" : " disabled"}>${processor.powered ? "Turn Off" : "Turn On"}</button>
      </div>
      ${hasActiveQuartermaster() ? `<div class="subtle bonus-line">Quartermaster bonus active - loot doubled</div>` : ""}
    </div>`;
}

function renderProcessorPopup() {
  if (!state.processorOpen || state.mode !== "playing") return "";
  return `
    <section class="panel processor-popup mini-console" ${popupStyle("processor")}>
      ${draggableHeader("processor", "Processor", processorStatusLabel(), "processor")}
      ${renderProcessorPanel()}
      <div class="command-row">
        <button class="command" data-command="inventory">Inventory</button>
        <button class="command" data-command="processor">Close</button>
      </div>
    </section>`;
}

function patchKitCrafterStatusLabel() {
  const crafter = state.patchKitCrafter;
  if (!systemReadyForUse("scrap_processor")) return `Repair required ${Math.floor(systemHealth("scrap_processor"))}%`;
  if (crafter.outputBlocked) return "Processor bay full";
  if (crafter.materialBlocked) return "Waiting for reserved Processor metal";
  if (crafter.active) return `${patchKitOrderLabel(crafter)} - crafting ${Math.floor(crafter.progress * 100)}%`;
  if (patchKitCrafterHasOrder(crafter) && activeCraftingJob()) return `${patchKitOrderLabel(crafter)} - queued`;
  if (patchKitCrafterHasOrder(crafter)) return processorMetalCount() >= PATCH_KIT_METAL_COST ? `${patchKitOrderLabel(crafter)} - ready` : `${patchKitOrderLabel(crafter)} - waiting for reserved Processor metal`;
  return "No order";
}

function renderResearchPanel() {
  const researchData = researchDataCount();
  const researchReady = systemReadyForUse("crafting_table");
  const activeResearch = activeResearchKey();
  const installedCount = installedUpgrades().length;
  const researchStatus = !researchReady
    ? `Repair required ${Math.floor(systemHealth("crafting_table"))}%`
    : activeResearch
      ? `Researching ${UPGRADE_DEF_BY_ID[activeResearch].label}`
      : `${installedCount}/${UPGRADE_DEFS.length} installed`;
  const rows = UPGRADE_DEFS.map((def) => {
    const research = researchEntry(def.id);
    const progress = research.unlocked ? 100 : Math.floor(research.progress * 100);
    const status = research.unlocked
      ? "Installed"
      : research.active
        ? "Researching"
        : `Cost ${def.costResearchData} Research Data`;
    const canResearch = researchReady && !activeResearch && !research.unlocked && !research.active && researchData >= def.costResearchData;
    const tooltip = `${def.label} - ${def.description} Cost: ${def.costResearchData} Accord Research Data. Research time: ${def.duration} seconds. Effect: ${def.summary}`;
    return `
      <div class="research-upgrade ${research.unlocked ? "installed" : ""} ${research.active ? "active" : ""}" ${tooltipAttr(tooltip)}>
        <div class="research-upgrade-main">
          <span>${def.label}</span>
          <small>${def.summary}</small>
        </div>
        <strong>${status}</strong>
        <div class="machine-progress research-progress" aria-hidden="true"><div style="width:${progress}%"></div></div>
        <button class="command" data-command="research:${def.id}" ${canResearch ? "" : "disabled"}>${research.unlocked ? "Installed" : research.active ? "Researching" : "Research"}</button>
      </div>`;
  }).join("");
  return `
    <div class="device-panel crafting-device research-device">
      <div class="mini-header inline"><span>Research</span><small>${researchStatus}</small></div>
      <div class="research-upgrade-list">
        ${rows}
      </div>
      <div class="device-slots shared research-bay">
        <div>
          <div class="slot-heading"><span>Research Bay</span><small>Data only</small></div>
          ${renderSlotGrid(researchInventorySlots(), "research")}
        </div>
      </div>
      <div class="processor-order-status" ${tooltipAttr("Research consumes Accord Research Data from crew packs, storage, or the Research Bay.")}>
        <span>Research Data</span><strong>${researchData}</strong>
      </div>
      <div class="subtle">${activeResearch ? "Research waits until the active project finishes." : "Load or carry Accord Research Data before starting an upgrade."}</div>
    </div>`;
}

function renderCraftingPopup() {
  if (!state.craftingOpen || state.mode !== "playing") return "";
  const activeResearch = activeResearchKey();
  const installedCount = installedUpgrades().length;
  const status = activeResearch ? "Researching" : installedCount ? `${installedCount} installed` : "Ready";
  return `
    <section class="panel crafting-popup mini-console" ${popupStyle("crafting")}>
      ${draggableHeader("crafting", "Research", status, "crafting")}
      ${renderResearchPanel()}
      <div class="command-row">
        <button class="command" data-command="inventory">Inventory</button>
      </div>
    </section>`;
}

function renderInventoryPanel() {
  if (!state.inventoryOpen) return "";
  const carriedPatchKits = countItemInSlots(activeCrewInventory(), "patch_kit");
  const patchAction = carriedPatchKits > 0
    ? `<button class="command" data-command="patch-hull-carried">Patch Hull</button>`
    : "";
  return `
      <section class="panel inventory-popup mini-console" ${popupStyle("inventory")}>
        ${draggableHeader("inventory", "Inventory", currentCrew().role)}
        <div class="slot-heading"><span>Character Pack</span><small>${currentCrew().name}</small></div>
        ${renderSlotGrid(activeCrewInventory(), "char")}
        <div class="command-row">
          ${patchAction}
          <button class="command" data-command="inventory">Close</button>
        </div>
      </section>`;
}

function renderStorageCratePanel() {
  if (!state.storageOpen) return "";
  const index = clamp(state.activeStorageCrate, 0, state.storageCrates.length - 1);
  const crate = state.storageCrates[index];
  if (!crate) return "";
  const usedSlots = crate.slots.filter((slot) => slot.amount > 0).length;
  const totalItems = crate.slots.reduce((sum, slot) => sum + (slot.amount || 0), 0);
  return `
      <section class="panel storage-crate-popup mini-console" ${popupStyle("storage_crate")}>
        ${draggableHeader("storage_crate", crate.name, `${usedSlots}/24 slots`)}
        <div class="storage-crate-summary">
          <span>${storageCrateDefs[index]?.label ?? "Storage Crate"}</span>
          <strong>${totalItems} items</strong>
        </div>
        <div class="slot-heading"><span>Workshop Storage</span><small>doubleclick to pull</small></div>
        ${renderSlotGrid(crate.slots, `crate${index}`)}
        <div class="inventory-transfer-row">
          <button class="command" data-command="transfer-storage:scrap">Store Scrap</button>
          <button class="command" data-command="pull-storage:scrap">Pull Scrap</button>
          <button class="command" data-command="pull-storage:metal">Pull Metal</button>
          <button class="command" data-command="pull-storage:patch_kit">Pull Kit</button>
        </div>
        <div class="command-row">
          <button class="command" data-command="inventory">Inventory</button>
          <button class="command" data-command="storage-close">Close</button>
        </div>
      </section>`;
}

function renderTutorialPanel() {
  if (!state.tutorialOpen || state.mode !== "playing") return "";
  const slideIndex = clamp(state.tutorialSlide || 0, 0, TUTORIAL_SLIDES.length - 1);
  const slide = TUTORIAL_SLIDES[slideIndex];
  const isFirst = slideIndex === 0;
  const isLast = slideIndex === TUTORIAL_SLIDES.length - 1;
  const body = (slide.body ?? []).map((line) => `<p>${line}</p>`).join("");
  const keyLine = slide.keys ? `<div class="tutorial-keys">${slide.keys}</div>` : "";
  return `
      <section class="tutorial-overlay" aria-live="polite">
        <article class="panel tutorial-panel">
          <div class="tutorial-counter">${slideIndex + 1} / ${TUTORIAL_SLIDES.length}</div>
          <h2>${slide.title}</h2>
          <div class="tutorial-copy">${body}</div>
          ${keyLine}
          <div class="tutorial-actions">
            <button class="command" data-command="tutorial-prev" ${isFirst ? "disabled" : ""}>Back</button>
            <button class="command" data-command="tutorial-next">${isLast ? "Finish" : "Next"}</button>
            <button class="command tutorial-skip" data-command="tutorial-skip">Skip</button>
          </div>
        </article>
      </section>`;
}

function renderBoostableMeterName(label, boost, timer) {
  const marks = boost > 0
    ? `<span class="meter-boost" role="img" aria-label="+${boost} power ${boost === 1 ? "level" : "levels"}">${Array(boost).fill("+").join(" ")}</span><span class="meter-countdown">${Math.ceil(timer)}s</span>`
    : "";
  return `<span class="meter-name boostable-meter-name">${label}${marks}</span>`;
}

function updateHud() {
  applyUiScale();
  const workshopLayout = state.storageOpen && (state.processorOpen || state.craftingOpen)
    ? uiViewportWidth() < 760 ? "stacked" : "paired"
    : "";
  if (hud.dataset.workshopLayout !== workshopLayout) hud.dataset.workshopLayout = workshopLayout;
  const dodgePercent = Math.round(combatDodgeChance() * 100);
  const signature = JSON.stringify({
    shipDrillIndex: state.shipDrillIndex,
    mode: state.mode,
    uiScreen: state.uiScreen,
    paused: state.paused,
    powerOpen: state.powerOpen,
    processorOpen: state.processorOpen,
    craftingOpen: state.craftingOpen,
    storageOpen: state.storageOpen,
    activeStorageCrate: state.activeStorageCrate,
    power: {
      shields: state.power.shields,
      weapons: state.power.weapons,
      engines: state.power.engines,
      lifeSupport: state.power.lifeSupport,
      medbay: state.power.medbay,
      evasiveTimer: Math.ceil(state.power.evasiveTimer),
      evasiveDodgeBonus: activeEvasiveDodgeBonus(),
      dodgePercent,
      reactorOutput: reactorOutput(),
      baseReactorOutput: baseReactorOutput(),
      reactorBoostBonus: activeReactorBoostBonus(),
      reactorBoostTimer: Math.ceil(state.reactorBoostTimer),
      shieldBoostBonus: activeShieldBoostBonus(),
      shieldBoostTimer: Math.ceil(state.shieldBoostTimer),
      engineBoostBonus: activeEngineBoostBonus(),
      engineBoostTimer: Math.ceil(state.engineBoostTimer),
      used: powerUsed(),
      autoFire: state.autoFire,
    },
    galaxyOpen: state.galaxyOpen,
    galaxyDestinationId: state.galaxyDestinationId,
    galaxyDebugFlyEverywhere: state.galaxyDebugFlyEverywhere,
    galaxyRouteBlockedFlash: Math.ceil((state.galaxyRouteBlockedFlash || 0) * 10),
    galaxyEvent: state.galaxyEvent ? [state.galaxyEvent.available, state.galaxyEvent.open, state.galaxyEvent.type, state.galaxyEvent.nodeId, state.galaxyEvent.choices.map((choice) => choice.id).join(",")] : "",
    galaxyShop: state.galaxyShop ? [
      state.galaxyShop.available,
      state.galaxyShop.open,
      state.galaxyShop.nodeId,
      state.galaxyShop.tab,
      SHOP_ITEMS.map((entry) => `${entry.item}:${state.galaxyShop.stock?.[entry.item] ?? 0}`).join(","),
    ] : "",
    galaxy: state.galaxy ? [state.galaxy.depth, state.galaxy.current, state.galaxy.nodes.map((node) => `${node.id}:${node.status}`).join(",")] : null,
    sound: soundEnabled,
    sfxVolume,
    musicVolume,
    options: state.optionsOpen,
    debug: state.debugOpen,
    credits: state.creditsOpen,
    storyIntroGateOpen: state.storyIntroGateOpen,
    storyIntroOpen: state.storyIntroOpen,
    storyIntroSlide: state.storyIntroSlide,
    tutorialOpen: state.tutorialOpen,
    tutorialSlide: state.tutorialSlide,
    tutorialResumeOnClose: state.tutorialResumeOnClose,
    tutorialPreview: state.tutorialPreview,
    crew: state.selectedCrew,
    crewStatus: state.crewStatus.map((crew) => [Math.floor(crew.hp), Math.floor(crew.stress), Math.floor(crew.fatigue)]),
    hull: Math.floor(state.hull),
    shield: Math.floor(state.shield),
    oxygen: Math.floor(state.oxygen),
    weapon: Math.floor(state.weaponCharge),
    run: Math.floor(state.runTime),
    outcome: state.outcome,
    scrap: state.scrap,
    metal: state.metal,
    parts: state.parts,
    kits: state.inventory.patchKits,
    medGel: state.inventory.medGel,
    capacitors: state.inventory.capacitors,
    researchData: state.inventory.researchData,
    inventory: state.inventoryOpen,
    inventoryCrate: state.inventoryCrate,
    inventorySlots: [
      activeCrewInventory().map((slot) => `${slot.item}:${slot.amount}`).join(","),
      state.storageCrates.map((crate) => crate.slots.map((slot) => `${slot.item}:${slot.amount}`).join(",")).join("|"),
      scrapProcessorInventorySlots().map((slot) => `${slot.item}:${slot.amount}`).join(","),
    ],
    scrapProcessor: {
      powered: state.scrapProcessor.powered,
      active: state.scrapProcessor.active,
      processed: state.scrapProcessor.processed,
      remaining: state.scrapProcessor.remaining,
      unlimited: state.scrapProcessor.unlimited,
      outputBlocked: state.scrapProcessor.outputBlocked,
    },
    patchKitCrafter: {
      active: state.patchKitCrafter.active,
      processed: state.patchKitCrafter.processed,
      remaining: state.patchKitCrafter.remaining,
      unlimited: state.patchKitCrafter.unlimited,
      materialBlocked: state.patchKitCrafter.materialBlocked,
      outputBlocked: state.patchKitCrafter.outputBlocked,
    },
    research: JSON.parse(JSON.stringify(state.research)),
    galaxyShop: state.galaxyShop ? {
      available: state.galaxyShop.available,
      open: state.galaxyShop.open,
      nodeId: state.galaxyShop.nodeId,
      tab: state.galaxyShop.tab,
      stock: state.galaxyShop.stock,
    } : null,
    log: state.log,
    prompt: state.prompt,
    enemy: state.enemy ? [state.enemy.heavy, Math.ceil(state.enemy.hull)] : null,
    breach: state.breach ? [
      state.breach.room,
      state.breach.severity,
      Math.floor(state.breachTimer),
      Math.floor(state.breach.alignment),
      state.breach.clamps,
      Math.floor(state.breach.weld),
      state.breach.patched,
      state.breach.sealed,
      state.breach.finalChoice,
      state.breach.reopenedWeakSeal,
      Math.floor((state.breach.alignCursor ?? 0) * 100),
      Math.floor((state.breach.alignTarget ?? 0) * 100),
      state.breach.alignDirection,
      state.breach.alignFeedback,
      Math.ceil((state.breach.alignFeedbackTimer ?? 0) * 10),
      state.breach.nextClamp,
      (state.breach.lockedClamps ?? []).join(","),
      state.breach.clampFeedback,
      Math.ceil((state.breach.clampFeedbackTimer ?? 0) * 10),
    ] : null,
    weakSeals: state.weakSeals.map((seal) => [seal.room, seal.x, seal.y, seal.severity, seal.reopened]),
    bulkheads: { ...state.bulkheadClosed },
    task: state.task ? [state.task.type, Math.floor(state.task.timer * 10)] : null,
    rooms: Object.entries(state.roomStates).map(([name, data]) => [name, Math.floor(data.pressure), Math.floor(data.oxygen)]),
    systems: Object.entries(state.systemHp).map(([key, hp]) => [key, Math.floor(hp)]),
  });
  if (signature === lastHudSignature || (time - lastHudUpdate < 0.08 && state.mode !== "menu" && !state.paused)) {
    return;
  }
  lastHudSignature = signature;
  lastHudUpdate = time;

  const activeRole = currentCrew();
  const activeVitals = currentCrewStatus();
  const activeMaxHp = crewMaxHp(activeVitals);
  const activeHp = activeVitals ? clamp(activeVitals.hp, 0, activeMaxHp) : 0;
  const activeHpPercent = activeMaxHp > 0 ? (activeHp / activeMaxHp) * 100 : 0;
  const activeHpLabel = activeVitals?.hp <= 0 ? "DOWN" : `${Math.ceil(activeHp)}`;
  const meters = [
    [`${activeRole?.name ?? "Crew"} HP`, activeHpPercent, activeRole?.color ?? "#fff1b8", activeHpLabel],
    ["Hull", state.hull, "#ff6666"],
    ["Shield", state.shield, "#62b7ff", undefined, activeShieldBoostBonus(), state.shieldBoostTimer],
    ["Weapon", state.weaponCharge, "#f59f62"],
  ];

  const topbar = meters
    .map(([label, value, color, valueLabel, boost, timer]) => `
      <div class="meter">
        <div class="meter-label">${boost === undefined ? `<span class="meter-name">${label}</span>` : renderBoostableMeterName(label, boost, timer)}<span>${valueLabel ?? `${Math.floor(value)}%`}</span></div>
        <div class="meter-track"><div class="meter-fill" style="width:${clamp(value, 0, 100)}%; --meter-color:${color}"></div></div>
      </div>`)
    .join("");
  const systemMeters = `<div class="topbar-systems">
    <div class="meter reactor-meter">
      <div class="meter-label">${renderBoostableMeterName("Reactor", activeReactorBoostBonus(), state.reactorBoostTimer)}<span>${reactorOutput()}</span></div>
    </div>
    <div class="meter engines-meter">
      <div class="meter-label">${renderBoostableMeterName("Engines", activeEngineBoostBonus(), state.engineBoostTimer)}</div>
      <div class="meter-detail">Dodge ${dodgePercent}%</div>
      <div class="meter-detail meter-countdown">${activeEvasiveDodgeBonus() > 0 ? `Evasive ${Math.ceil(state.power.evasiveTimer)}s` : "&nbsp;"}</div>
    </div>
  </div>`;

  const crew = crewRoles
    .map((role, index) => {
      const vitals = state.crewStatus[index];
      const down = vitals.hp <= 0;
      const hpLabel = down ? "DOWN" : `HP ${Math.floor(vitals.hp)}`;
      return `
      <button class="crew-row ${index === state.selectedCrew ? "active" : ""} ${down ? "down" : ""}" data-command="crew:${index}">
        <span class="crew-portrait" style="${crewPortraitStyle(role)}"></span>
        <span><span class="crew-name">${role.name} - ${role.role}</span><br><span class="crew-skill">${role.skill}</span><span class="crew-vitals">${hpLabel}</span></span>
        <span class="crew-key">${index + 1}</span>
      </button>`;
    })
    .join("");

  const enemyLine = state.enemy
    ? `${state.enemy.label ?? "Enemy"} ${Math.max(0, Math.ceil(state.enemy.hull))}/${state.enemy.maxHull}`
    : "No enemy contact";
  const breachLine = state.breach ? `Breach: ${state.breach.room}` : "No breach";
  const breachActionStrip = renderBreachActionStrip();
  const promptStatusLine = breachActionStrip ? enemyLine : `${enemyLine} | ${breachLine}`;
  const door = activeBulkheadInteraction()?.bulkhead;
  const jumpHint = firstJumpHint();
  const lesson = !state.paused && currentShipDrill();
  const repeatsPrompt = lesson || jumpHint === "[E] Use Pilot Console" || jumpHint === "[E] Repair Pilot Console";
  const recentLog = state.log.slice(0, 3).map((line) => `<div>${line}</div>`).join("");
  const breachPanel = renderBreachPanel();
  const powerPanel = renderPowerPanel();
  const galaxyPanel = renderGalaxyPanel();
  const galaxyEventPanel = renderGalaxyEventPanel();
  const galaxyShopPanel = renderGalaxyShopPanel();
  const inventoryPanel = renderInventoryPanel();
  const storageCratePanel = renderStorageCratePanel();
  const processorPanel = renderProcessorPopup();
  const craftingPanel = renderCraftingPopup();
  const musicMuteLabel = musicVolume <= 0 ? "Unmute" : "Mute";
  const sfxMuteLabel = sfxVolume <= 0 ? "Unmute" : "Mute";
  const zoomPercent = gameZoomPercent();
  const zoomRatio = gameZoomRatio();
  const uiScalePercentValue = uiScalePercent();
  const uiScaleRatioValue = uiScaleRatio();
  const canSpawnEnemyFromPause = state.mode === "playing" && !state.outcome && !state.enemy;
  const canTestBreachFromPause = state.mode === "playing" && !state.outcome;
  const debugEnemyButtons = canSpawnEnemyFromPause
    ? enemyDebugTypes.map((type) => {
      const enemy = enemyTypeDefs[type];
      return `<button class="command" data-command="enemy:${type}">${enemy.label}</button>`;
    }).join("")
    : "";
  const debugPanel = state.debugOpen ? `
      <section class="panel pause-menu debug-menu">
        <h1>Debug</h1>
        <p class="subtle">Test tools.</p>
        <div class="command-row">
          ${debugEnemyButtons}
          ${canTestBreachFromPause ? `<button class="command" data-command="test-breach">Test hull breach</button>` : ""}
          <button class="command" data-command="show-legacy-tutorial">Legacy Text Tutorial</button>
          <button class="command" data-command="debug-close">Back</button>
        </div>
      </section>` : "";
  const creditsPanel = state.creditsOpen ? `
      <section class="panel pause-menu credits-menu">
  <h1>Credits</h1>
  <div class="credits-copy">
    <strong>THE SHIP REMEMBERS</strong>
    <span>Created by Divine</span>
    <span>Made for AI Game Jam 3</span>

    <span class="credits-gap">Built with:</span>
    <span>LittleJS by Frank Force</span>
    <span>Vite</span>

    <span class="credits-gap">AI-assisted development:</span>
    <span>OpenAI Codex</span>

    <span class="credits-gap">Music:</span>
    <span>Created with Suno</span>

    <span class="credits-gap">Additional reference:</span>
    <span>LittleJS-AI by KilledByAPixel (MIT)</span>

    <span class="credits-gap">Contact:</span>
    <span>Discord: Divine7865</span>

    <span class="credits-thanks">Thank you for playing.</span>
  </div>
  <div class="command-row">
    <button class="command" data-command="credits-close">Back</button>
  </div>
      </section>` : "";
  const storySlideIndex = clamp(state.storyIntroSlide || 0, 0, STORY_INTRO_SLIDES.length - 1);
  const storySlide = STORY_INTRO_SLIDES[storySlideIndex];
  const storyIsFirstSlide = storySlideIndex === 0;
  const storyIsLastSlide = storySlideIndex === STORY_INTRO_SLIDES.length - 1;
  const storyFinalActionLabel = state.storyIntroStartsRun ? "Begin Run" : "Continue";
  const storySlideCounter = `${storySlideIndex + 1} / ${STORY_INTRO_SLIDES.length}`;
  const storyStartPanel = state.storyIntroGateOpen && !state.storyIntroOpen ? `
      <section class="story-overlay story-start-panel">
        <div class="story-intro-bg"></div>
        <div class="story-intro-vignette"></div>
        <div class="story-start-copy">
          <div class="story-intro-counter">OUTER ACCORD LANE</div>
          <h1 class="story-start-title">${GAME_TITLE}</h1>
          <button class="command story-start-button" data-command="story-start">Start Game</button>
        </div>
      </section>` : "";
  const storyIntroPanel = state.storyIntroOpen ? `
      <section class="story-overlay story-intro-panel">
        <div class="story-intro-bg"></div>
        <div class="story-intro-vignette"></div>
        <div class="story-intro-copy">
          <div class="story-intro-counter">${storySlideCounter}</div>
          <h1 class="story-intro-title">${storySlide.title}</h1>
          <p class="story-intro-body">${storySlide.body}</p>
          <div class="story-intro-actions">
            <button class="command" data-command="story-prev" ${storyIsFirstSlide ? "disabled" : ""}>Back</button>
            <button class="command" data-command="story-next">${storyIsLastSlide ? storyFinalActionLabel : "Next"}</button>
            <button class="command story-skip" data-command="story-skip">Skip</button>
          </div>
        </div>
      </section>` : "";
  const tutorialPanel = renderTutorialPanel();
  const optionsPanel = state.optionsOpen ? `
      <section class="panel options-menu">
        <div class="status-title">Options</div>
        <div class="option-row"><span>Music</span><span><button class="command" data-command="music-vol:down">-</button> <strong>${Math.round(musicVolume * 100)}%</strong> <button class="command" data-command="music-vol:up">+</button> <button class="command" data-command="music-mute">${musicMuteLabel}</button></span></div>
        <div class="option-row"><span>SFX</span><span><button class="command" data-command="sfx-vol:down">-</button> <strong>${Math.round(sfxVolume * 100)}%</strong> <button class="command" data-command="sfx-vol:up">+</button> <button class="command" data-command="sfx-mute">${sfxMuteLabel}</button></span></div>
        <div class="option-row zoom-row">
          <span>Game Zoom</span>
          <span class="zoom-control">
            <button class="command compact" data-command="zoom:down">-</button>
            <span class="zoom-track" data-zoom-track role="slider" tabindex="0" aria-label="Game zoom" aria-valuemin="${Math.round(GAME_ZOOM_MIN * 100)}" aria-valuemax="${Math.round(GAME_ZOOM_MAX * 100)}" aria-valuenow="${zoomPercent}" style="--zoom-ratio:${zoomRatio.toFixed(3)}">
              <span class="zoom-fill"></span>
              <span class="zoom-thumb"></span>
            </span>
            <strong data-zoom-value>${zoomPercent}%</strong>
            <button class="command compact" data-command="zoom:up">+</button>
            <button class="command compact" data-command="zoom-reset">Reset</button>
          </span>
        </div>
        <div class="option-row zoom-row">
          <span>UI Scale</span>
          <span class="zoom-control">
            <button class="command compact" data-command="ui-scale:down">-</button>
            <span class="zoom-track" data-ui-scale-track role="slider" tabindex="0" aria-label="UI scale" aria-valuemin="${Math.round(UI_SCALE_MIN * 100)}" aria-valuemax="${Math.round(UI_SCALE_MAX * 100)}" aria-valuenow="${uiScalePercentValue}" style="--zoom-ratio:${uiScaleRatioValue.toFixed(3)}">
              <span class="zoom-fill"></span>
              <span class="zoom-thumb"></span>
            </span>
            <strong data-ui-scale-value>${uiScalePercentValue}%</strong>
            <button class="command compact" data-command="ui-scale:up">+</button>
            <button class="command compact" data-command="ui-scale-reset">Reset</button>
          </span>
        </div>
        <div class="option-row"><span>Display</span><button class="command" data-command="fullscreen">Fullscreen</button></div>
        <div class="subtle">Esc closes menus or pauses.</div>
        <div class="command-row">
          <button class="command" data-command="options">Close</button>
          <button class="command" data-command="restart">Restart</button>
        </div>
      </section>` : "";

  const mapScroll = state.galaxyOpen ? hud.querySelector(".galaxy-map-scroll") : null;
  const mapScrollLeft = mapScroll?.scrollLeft ?? 0;
  const mapScrollTop = mapScroll?.scrollTop ?? 0;
  hud.innerHTML = `
    <div class="panel topbar"><div class="topbar-meters">${topbar}</div>${systemMeters}</div>
    ${state.mode === "playing" ? `
      <aside class="panel status-panel">
        <div class="status-title">${GAME_TITLE}</div>
        <div class="subtle">${BUILD} | Scrap ${state.scrap} | Metal ${state.metal} | Parts ${state.parts} | Data ${state.inventory.researchData}</div>
        <div class="status-lines"><span>${enemyLine}</span><span>${breachLine}</span></div>
        <div class="log">${recentLog}</div>
      </aside>
      <div class="panel prompt-bar">
        <div class="prompt-context">
          ${lesson ? `<strong class="first-jump-hint">Practice ${state.shipDrillIndex + 1}/${SHIP_DRILLS.length}: ${lesson.title}</strong><span>${shipDrillHint(lesson)}</span>`
            : jumpHint ? `<strong class="first-jump-hint">First jump: ${jumpHint}</strong>` : ""}
          ${!repeatsPrompt && (state.prompt || !jumpHint) ? `<span>${state.prompt || "Ship stable."}</span>` : ""}
          ${door ? `<button class="command" data-command="bulkhead:${door.id}">${bulkheadActionLabel(door)}</button>` : ""}
        </div>
        <span class="prompt-status">${lesson ? '<button class="command" data-command="skip-ship-drill">Skip practice</button>' : `<span class="subtle">${promptStatusLine}</span>`}${breachActionStrip}</span>
      </div>
      ${breachPanel}
      ${powerPanel}
      ${galaxyPanel}
      ${galaxyEventPanel}
      ${galaxyShopPanel}
      ${processorPanel}
      ${craftingPanel}
      ${storageCratePanel}` : ""}
    ${state.mode === "menu" && !state.optionsOpen ? `
      <section class="start-overlay">
        <h1>${GAME_TITLE}</h1>
        <div class="crew-grid">${crew}</div>
        <div class="command-row">
          <button class="command" data-command="start">Singleplayer</button>
        </div>
      </section>` : ""}
    ${storyStartPanel}
    ${storyIntroPanel}
    ${tutorialPanel}
    ${state.uiScreen === UI_SCREEN.tutorialRestart ? `
      <dialog class="panel pause-menu tutorial-restart-menu" role="alertdialog" aria-labelledby="tutorial-restart-title" aria-describedby="tutorial-restart-warning">
        <h1 id="tutorial-restart-title">Restart for Training?</h1>
        <p id="tutorial-restart-warning">Your current run and all its progress will be lost. Start over from the first tutorial step?</p>
        <div class="command-row">
          <button class="command" data-command="tutorial-restart-cancel" autofocus>Cancel</button>
          <button class="command danger" data-command="tutorial-restart-confirm">Restart and Play</button>
        </div>
      </dialog>` : ""}
    ${state.paused && state.uiScreen !== UI_SCREEN.tutorialRestart && !state.optionsOpen && !state.debugOpen && !state.creditsOpen && !state.storyIntroOpen && !state.tutorialOpen ? `
      <section class="panel pause-menu">
        <h1>${state.outcome === "win" ? "Vector Stable" : state.outcome === "loss" ? "Run Failed" : "Paused"}</h1>
        <p class="subtle">${state.outcome ? state.log[0] : "Game paused."}</p>
        <div class="command-row">
          ${state.outcome === "win" ? `<button class="command" data-command="keep-flying">Keep Flying</button>` : ""}
          ${state.outcome ? `<button class="command" data-command="restart">Restart</button>` : `<button class="command" data-command="resume">Resume</button>`}
          ${!state.outcome ? `<button class="command" data-command="restart">Restart</button>` : ""}
          ${!state.outcome ? `<button class="command" data-command="show-intro">Show Intro</button>` : ""}
          ${!state.outcome ? `<button class="command" data-command="show-tutorial">Replay Tutorial</button>` : ""}
          ${currentShipDrill() && !state.outcome ? '<button class="command" data-command="skip-ship-drill">Skip practice</button>' : ""}
          <button class="command" data-command="options">Options</button>
          <button class="command" data-command="credits">Credits</button>
          ${!state.outcome ? `<button class="command" data-command="debug">Debug</button>` : ""}
        </div>
      </section>` : ""}
    ${optionsPanel}
    ${debugPanel}
    ${creditsPanel}
    ${inventoryPanel}
  `;
  const topbarElement = hud.querySelector(".topbar");
  hud.style.setProperty("--topbar-bottom", `${topbarElement.offsetTop + topbarElement.offsetHeight}px`);
  if (mapScrollLeft || mapScrollTop) {
    const nextMapScroll = hud.querySelector(".galaxy-map-scroll");
    if (nextMapScroll) {
      nextMapScroll.scrollLeft = mapScrollLeft;
      nextMapScroll.scrollTop = mapScrollTop;
    }
  }
  if (storyStartPanel || storyIntroPanel) {
    const storyImage = state.storyIntroOpen ? storySlide.image : STORY_INTRO_SLIDES[0].image;
    const storyImageUrl = new URL(storyImage, document.baseURI).href;
    hud.querySelector(".story-intro-bg")?.style.setProperty("--story-image", `url("${storyImageUrl}")`);
  }
  clampOpenPopupsToViewport();
  applyHudTooltips();
  const restartDialog = hud.querySelector(".tutorial-restart-menu");
  if (restartDialog) {
    restartDialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      handleHudCommand("tutorial-restart-cancel");
    });
    restartDialog.showModal();
  }

}

function handleHudCommand(command) {
  if (state.uiScreen === UI_SCREEN.tutorialRestart) {
    if (command === "tutorial-restart-cancel") {
      setUiScreen(UI_SCREEN.paused);
      updateHud();
      hud.querySelector('[data-command="show-tutorial"]')?.focus();
    } else if (command === "tutorial-restart-confirm") {
      resetGame({ selectedCrew: state.selectedCrew });
      beginRun();
      invalidateHud();
      updateHud();
    }
    return;
  }
  if (command === "show-tutorial") {
    if (state.uiScreen === UI_SCREEN.paused && !state.outcome && !state.storyIntroOpen && !state.tutorialOpen) {
      setUiScreen(UI_SCREEN.tutorialRestart);
      updateHud();
    }
    return;
  }
  if (command === "show-legacy-tutorial") {
    if (state.uiScreen === UI_SCREEN.debug && !state.outcome) {
      setUiScreen(UI_SCREEN.paused);
      openTutorial();
    }
    return;
  }
  if (command === "skip-ship-drill") {
    if (currentShipDrill() && !state.tutorialOpen && !state.outcome) leaveShipDrill();
    return;
  }
  if (command.startsWith("crew:")) {
    state.selectedCrew = clamp(Number.parseInt(command.slice(5), 10), 0, crewRoles.length - 1);
    sfx("crewSelected");
    return;
  }
  if (command.startsWith("bulkhead:")) {
    const bulkhead = bulkheads.find((entry) => entry.id === command.slice(9));
    if (bulkhead) toggleBulkhead(bulkhead);
    return;
  }
  if (command === "keep-flying") {
    if (!state.paused || state.outcome !== "win") return;
    state.outcome = "";
    state.galaxyDebugFlyEverywhere = true;
    setUiScreen(UI_SCREEN.playing);
    log("Sector cleared. Fly Everywhere enabled.");
    setGalaxyOpen(true);
    return;
  }
  if (command === "galaxy-debug-fly") {
    state.galaxyDebugFlyEverywhere = !state.galaxyDebugFlyEverywhere;
    if (!galaxyDestination(state.galaxyDestinationId)) state.galaxyDestinationId = "";
    log(state.galaxyDebugFlyEverywhere ? "Debug: Fly Everywhere enabled." : "Debug: Fly Everywhere disabled.");
    sfx("click");
    invalidateHud();
    updateHud();
    return;
  }
  if (command.startsWith("galaxy-node:")) {
    setGalaxyDestination(command.slice(12));
    return;
  }
  if (command === "galaxy-cancel-destination") {
    setGalaxyDestination();
    return;
  }
  if (command === "galaxy-confirm-jump") {
    if (state.galaxyOpen && !state.paused && state.galaxyDestinationId) {
      selectGalaxyNode(state.galaxyDestinationId);
    }
    return;
  }
  if (command.startsWith("galaxy-event-choice:")) {
    resolveGalaxyEventChoice(command.slice(20));
    return;
  }
  if (command === "galaxy-event-open") {
    reopenGalaxyEvent();
    return;
  }
  if (command === "galaxy-event-close") {
    closeGalaxyEvent();
    return;
  }
  if (command.startsWith("shop-tab:")) {
    if (state.galaxyShop?.open) {
      state.galaxyShop.tab = command.slice(9) === "sell" ? "sell" : "buy";
      sfx("inventorySlot");
    }
    return;
  }
  if (command.startsWith("shop-buy:")) {
    buyGalaxyShopItem(command.slice(9));
    return;
  }
  if (command.startsWith("shop-sell:")) {
    sellGalaxyShopItem(command.slice(10));
    return;
  }
  if (command === "shop-repair") {
    repairAtGalaxyShop();
    return;
  }
  if (command === "shop-open") {
    reopenGalaxyShop();
    return;
  }
  if (command === "shop-close") {
    closeGalaxyShop();
    return;
  }
  if (command.startsWith("slot-transfer:")) {
    const [, source, index] = command.split(":");
    transferSlot(source, Number.parseInt(index, 10));
    return;
  }
  if (command.startsWith("crate-select:")) {
    state.inventoryCrate = clamp(Number.parseInt(command.slice(13), 10), 0, state.storageCrates.length - 1);
    sfx("inventorySlot");
    return;
  }
  if (command.startsWith("storage-open:")) {
    openStorageCrate(clamp(Number.parseInt(command.slice(13), 10), 0, state.storageCrates.length - 1), { force: true });
    return;
  }
  if (command === "storage-close") {
    closeStorageCrate();
    return;
  }
  if (command.startsWith("transfer-storage:")) {
    if (!state.storageOpen) {
      sfx("inventoryInvalid");
      return;
    }
    if (transferFirstItem(activeCrewInventory(), activeStorageSlots(), command.slice(17))) sfx("shipStorage");
    else sfx("inventoryInvalid");
    return;
  }
  if (command.startsWith("pull-storage:")) {
    if (!state.storageOpen) {
      sfx("inventoryInvalid");
      return;
    }
    if (transferFirstItem(activeStorageSlots(), activeCrewInventory(), command.slice(13))) sfx("shipStorage");
    else sfx("inventoryInvalid");
    return;
  }
  if (command.startsWith("power:")) {
    const [, key, direction] = command.split(":");
    queuePowerTransfer(key, direction === "up" ? 1 : -1);
    return;
  }
  if (command.startsWith("zoom:")) {
    setGameZoom(gameZoom + (command.endsWith("up") ? GAME_ZOOM_STEP : -GAME_ZOOM_STEP), true);
    return;
  }
  if (command === "zoom-reset") {
    setGameZoom(GAME_ZOOM_DEFAULT, true);
    return;
  }
  if (command.startsWith("ui-scale:")) {
    setUiScale(uiScale + (command.endsWith("up") ? UI_SCALE_STEP : -UI_SCALE_STEP), true);
    return;
  }
  if (command === "ui-scale-reset") {
    setUiScale(UI_SCALE_DEFAULT, true);
    return;
  }
  if (command.startsWith("processor-queue:")) queueScrapProcessorOrder(command.slice(16));
  if (command === "processor-unlimited") queueScrapProcessorOrder("unlimited");
  if (command === "processor-abort") abortScrapProcessorOrder();
  if (command.startsWith("craft-kit-queue:")) queuePatchKitOrder(command.slice(16));
  if (command === "craft-kit-unlimited") queuePatchKitOrder("unlimited");
  if (command === "craft-kit-abort") abortPatchKitOrder();
  if (command === "processor-load") loadScrapProcessor();
  if (command === "processor-start") queueScrapProcessorOrder(1);
  if (command === "processor-unload") unloadScrapProcessor();
  if (command === "processor-power") {
    if (!state.scrapProcessor.powered && !requireSystemReady("scrap_processor", "powering on")) return;
    state.scrapProcessor.powered = !state.scrapProcessor.powered;
    if (!state.scrapProcessor.powered) state.scrapProcessor.active = false;
    log(state.scrapProcessor.powered ? "Processor powered." : "Processor shut down.");
  }
  if (command === "research-fire") {
    startFireInsulationResearch();
    return;
  }
  if (command.startsWith("research:")) {
    startResearch(command.slice(9));
    return;
  }
  if (command === "processor") {
    setProcessorOpen(!state.processorOpen);
  }
  if (command === "crafting") {
    setCraftingOpen(!state.craftingOpen);
  }
  if (command === "start") beginRun();
  if (command === "story-start") startStoryIntroGate();
  if (command === "story-begin") confirmStoryIntro();
  if (command === "story-next") nextStoryIntroSlide();
  if (command === "story-prev") previousStoryIntroSlide();
  if (command === "story-skip") skipStoryIntro();
  if (command === "show-intro") openStoryIntro(false);
  if (command === "tutorial-next") nextTutorialSlide();
  if (command === "tutorial-prev") previousTutorialSlide();
  if (command === "tutorial-skip") skipTutorial();
  if (command === "restart") {
    returnToModeMenu();
  }
  if (command === "mode-menu") returnToModeMenu();
  if (command === "combat") {
    beginRun({ skipDrill: true });
    startCombat("corsair_raider");
  }
  if (command === "resume") setUiScreen(UI_SCREEN.playing);
  if (command === "inventory") toggleInventory();
  if (command === "options") {
    if (state.optionsOpen) setUiScreen(state.mode === "menu" ? UI_SCREEN.title : UI_SCREEN.paused);
    else setUiScreen(UI_SCREEN.options);
  }
  if (command === "debug") setUiScreen(UI_SCREEN.debug);
  if (command === "debug-close") setUiScreen(UI_SCREEN.paused);
  if (command === "credits") setUiScreen(UI_SCREEN.credits);
  if (command === "credits-close") setUiScreen(UI_SCREEN.paused);
  if (command === "galaxy-close") setGalaxyOpen(false);
  if (command === "galaxy") setGalaxyOpen(!state.galaxyOpen);
  if (command === "power") {
    if (state.powerOpen) closePilotPowerMenu();
    else openPilotPowerMenu();
  }
  if (command === "power-close") closePilotPowerMenu();
  if (command === "auto-fire") {
    state.autoFire = !state.autoFire;
    state.autoFireDelayTimer = 0;
    log(state.autoFire ? "Auto-fire enabled." : "Auto-fire disabled.");
    invalidateHud();
  }
  if (command === "evasive") triggerEvasiveManeuver();
  if (command === "breach-align") alignBreachRig();
  if (command === "breach-clamp") clampBreachRig();
  if (command.startsWith("breach-clamp:")) clampBreachRig(command.slice(13));
  if (command === "breach-weld") weldBreachRig();
  if (command === "breach-seal-only") finishBreachWeakSeal();
  if (command === "breach-patch-kit") finishBreachWithPatchKit();
  if (command === "isolate-breach") isolateBreachRoom();
  if (command === "seal-breach") routeToBreachSeal();
  if (command === "close-bulkheads") setAllBulkheads(true);
  if (command === "open-bulkheads") setAllBulkheads(false);
  if (command === "craft-kit") craftPatchKit();
  if (command === "craft-parts") craftParts();
  if (command === "patch-hull") usePatchKit();
  if (command === "patch-hull-carried") usePatchKit(true);
  if (command === "use") interact();
  if (command === "fire") fireWeapon(true);
  if (command === "sound") {
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
      sfx("click");
      updateMusicAsset();
    } else {
      stopMusicAsset();
      stopBreachSound();
    }
  }
  if (command.startsWith("sfx-vol:")) {
    sfxVolume = clamp(sfxVolume + (command.endsWith("up") ? 0.1 : -0.1), 0, 1);
    if (sfxVolume > 0) sfxLastNonzeroVolume = sfxVolume;
    updateBreachSoundVolume();
    sfx("click");
  }
  if (command.startsWith("music-vol:")) {
    musicVolume = clamp(musicVolume + (command.endsWith("up") ? 0.1 : -0.1), 0, 1);
    if (musicVolume > 0) musicLastNonzeroVolume = musicVolume;
    updateMusicAsset();
  }
  if (command === "music-mute") {
    if (musicVolume <= 0) musicVolume = musicLastNonzeroVolume;
    else {
      musicLastNonzeroVolume = musicVolume;
      musicVolume = 0;
    }
    updateMusicAsset();
  }
  if (command === "sfx-mute") {
    if (sfxVolume <= 0) sfxVolume = sfxLastNonzeroVolume;
    else {
      sfxLastNonzeroVolume = sfxVolume;
      sfxVolume = 0;
    }
    updateBreachSoundVolume();
    sfx("click");
  }
  if (command === "fullscreen") {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }
  if (command === "pause") setUiScreen(UI_SCREEN.paused);
  if (command.startsWith("enemy:")) {
    startCombat(command.slice(6));
    setUiScreen(UI_SCREEN.playing);
  }
  if (command === "small") {
    startCombat("pirate_scout");
    setUiScreen(UI_SCREEN.playing);
  }
  if (command === "heavy") {
    startCombat("breach_cutter");
    setUiScreen(UI_SCREEN.playing);
  }
  if (command === "test-breach") {
    setUiScreen(UI_SCREEN.playing);
    spawnBreach();
  }
}

function applyCamera() {
  const narrow = window.innerWidth < 700;
  const targetWidth = 28.5;
  const targetHeight = 16.5;
  const desktopScale = Math.min(window.innerWidth / targetWidth, window.innerHeight / targetHeight);
  const baseScale = narrow ? 24 : clamp(desktopScale, 38, 46);
  cameraWorldScale = baseScale * gameZoom;
  cameraWorldPos = narrow ? vec2(10.6, 4.3) : vec2(12.85, 7.5);
  setCameraScale(cameraWorldScale);
  setCameraPos(cameraWorldPos);
  clampOpenPopupsToViewport();
}

function slotRefFromElement(element) {
  if (!element) return null;
  const source = element.getAttribute("data-slot-source");
  const index = Number.parseInt(element.getAttribute("data-slot-index"), 10);
  if (!source || Number.isNaN(index)) return null;
  return slotRef(source, index);
}

function ensureInventoryDragPreview() {
  let preview = document.querySelector(".inventory-drag-preview");
  if (!preview) {
    preview = document.createElement("div");
    preview.className = "inventory-drag-preview";
    document.body.append(preview);
  }
  return preview;
}

function hideInventoryDragPreview() {
  const preview = document.querySelector(".inventory-drag-preview");
  if (preview) preview.classList.remove("visible");
}

function updateInventoryDragPreview(event) {
  if (!inventoryDragging?.item) return;
  const preview = ensureInventoryDragPreview();
  preview.innerHTML = `
    ${inventoryIconMarkup(inventoryDragging.item, 28)}
    <span>${inventoryItemLabel(inventoryDragging.item)}</span>
    <strong>${inventoryDragging.amount > 1 ? inventoryDragging.amount : ""}</strong>`;
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  preview.classList.add("visible");
}

function clearInventoryDrag() {
  inventoryDragCandidate = null;
  inventoryDragging = null;
  hideInventoryDragPreview();
}

function handleInventorySlotClick(event, slotElement) {
  event.preventDefault();
  event.stopPropagation();
  if (suppressInventoryClick) {
    suppressInventoryClick = false;
    return;
  }
  if (event.detail > 1) return;
  const ref = slotRefFromElement(slotElement);
  if (!ref) return;
  sfx("inventorySlot");
  window.clearTimeout(inventorySlotClickTimer);
  inventorySlotClickTimer = window.setTimeout(() => {
    transferSlot(ref.source, ref.index);
  }, INVENTORY_CLICK_DELAY);
}

function handleInventorySlotDoubleClick(event, slotElement) {
  event.preventDefault();
  event.stopPropagation();
  window.clearTimeout(inventorySlotClickTimer);
  const ref = slotRefFromElement(slotElement);
  if (!ref) return;
  sfx("inventorySlot");
  handleInventoryDoubleClick(ref.source, ref.index);
}

function startInventoryDragCandidate(event, slotElement) {
  const ref = slotRefFromElement(slotElement);
  const slot = ref ? slotFromRef(ref) : null;
  if (!slot?.item || slot.amount <= 0) return;
  inventoryDragCandidate = {
    ref,
    item: slot.item,
    amount: slot.amount,
    startX: event.clientX,
    startY: event.clientY,
  };
}

function updateInventoryDragCandidate(event) {
  if (!inventoryDragCandidate) return;
  const dx = event.clientX - inventoryDragCandidate.startX;
  const dy = event.clientY - inventoryDragCandidate.startY;
  if (!inventoryDragging && Math.hypot(dx, dy) >= INVENTORY_DRAG_THRESHOLD) {
    inventoryDragging = { ...inventoryDragCandidate };
  }
  if (inventoryDragging) {
    event.preventDefault();
    updateInventoryDragPreview(event);
  }
}

function finishInventoryDrag(event) {
  if (!inventoryDragCandidate) return;
  if (!inventoryDragging) {
    clearInventoryDrag();
    return;
  }
  event.preventDefault();
  const targetElement = document.elementFromPoint(event.clientX, event.clientY)?.closest?.(".inventory-slot");
  const targetRef = slotRefFromElement(targetElement);
  let moved = false;
  if (targetRef) {
    moved = transferStackBetween(inventoryDragging.ref, targetRef);
  } else if (inventoryDragging.ref.source === "processor" || inventoryDragging.ref.source === "processorOut") {
    moved = transferStackToFirstTarget(inventoryDragging.ref, "char");
  }
  if (!moved) sfx("inventoryInvalid");
  suppressInventoryClick = true;
  clearInventoryDrag();
}

function bindInventoryInteractions() {
  hud.addEventListener("click", (event) => {
    const slotElement = event.target.closest(".inventory-slot");
    if (slotElement) {
      handleInventorySlotClick(event, slotElement);
    }
  });
  hud.addEventListener("dblclick", (event) => {
    const slotElement = event.target.closest(".inventory-slot");
    if (slotElement) handleInventorySlotDoubleClick(event, slotElement);
  });
  hud.addEventListener("pointerdown", (event) => {
    const slotElement = event.target.closest(".inventory-slot");
    if (slotElement) startInventoryDragCandidate(event, slotElement);
  });
  window.addEventListener("pointermove", updateInventoryDragCandidate);
  window.addEventListener("pointerup", finishInventoryDrag);
}

function startPopupDrag(event) {
  if (event.target.closest(".popup-close")) return;
  const handle = event.target.closest("[data-popup-handle]");
  if (!handle) return;
  const panel = handle.closest(".panel");
  if (!panel) return;
  const id = handle.getAttribute("data-popup-handle");
  const rect = panel.getBoundingClientRect();
  const left = screenToUi(rect.left);
  const top = screenToUi(rect.top);
  popupDragState = {
    id,
    panel,
    offsetX: screenToUi(event.clientX - rect.left),
    offsetY: screenToUi(event.clientY - rect.top),
  };
  panel.classList.add("dragging");
  panel.style.left = `${left}px`;
  panel.style.top = `${top}px`;
  panel.style.right = "auto";
  panel.style.bottom = "auto";
  panel.style.transform = "none";
  event.preventDefault();
  event.stopPropagation();
}

function updatePopupDrag(event) {
  if (!popupDragState) return;
  const pos = clampPopupPosition(
    screenToUi(event.clientX) - popupDragState.offsetX,
    screenToUi(event.clientY) - popupDragState.offsetY,
    popupDragState.panel,
  );
  popupDragState.panel.style.left = `${pos.x}px`;
  popupDragState.panel.style.top = `${pos.y}px`;
  state.popupPositions[popupDragState.id] = pos;
  event.preventDefault();
}

function finishPopupDrag() {
  if (!popupDragState) return;
  popupDragState.panel.classList.remove("dragging");
  popupDragState = null;
}

function bindPopupDragging() {
  hud.addEventListener("pointerdown", startPopupDrag);
  window.addEventListener("pointermove", updatePopupDrag);
  window.addEventListener("pointerup", finishPopupDrag);
}

function handleHudInput(event) {
  const input = event.target.closest("[data-setting='game-zoom']");
  if (!input) return;
  setGameZoom(Number(input.value) / 100, false);
  event.stopPropagation();
}

function pointerRatioFromTrack(track, clientX, fallbackRatio) {
  const rect = track.getBoundingClientRect();
  return rect.width > 0 ? clamp((clientX - rect.left) / rect.width, 0, 1) : fallbackRatio;
}

function zoomValueFromTrack(track, clientX) {
  const ratio = pointerRatioFromTrack(track, clientX, gameZoomRatio());
  return GAME_ZOOM_MIN + ratio * (GAME_ZOOM_MAX - GAME_ZOOM_MIN);
}

function uiScaleValueFromTrack(track, clientX) {
  const ratio = pointerRatioFromTrack(track, clientX, uiScaleRatio());
  return UI_SCALE_MIN + ratio * (UI_SCALE_MAX - UI_SCALE_MIN);
}

function updateScaleFromPointer(track, clientX) {
  if (track.matches("[data-ui-scale-track]")) {
    setUiScale(uiScaleValueFromTrack(track, clientX), false);
    return;
  }
  setGameZoom(zoomValueFromTrack(track, clientX), false);
}

function startZoomDrag(event) {
  const track = event.target.closest("[data-zoom-track], [data-ui-scale-track]");
  if (!track) return;
  zoomDragState = { track, pointerId: event.pointerId };
  track.setPointerCapture?.(event.pointerId);
  updateScaleFromPointer(track, event.clientX);
  event.preventDefault();
  event.stopPropagation();
}

function updateZoomDrag(event) {
  if (!zoomDragState || event.pointerId !== zoomDragState.pointerId) return;
  updateScaleFromPointer(zoomDragState.track, event.clientX);
  event.preventDefault();
}

function finishZoomDrag(event) {
  if (!zoomDragState || event.pointerId !== zoomDragState.pointerId) return;
  zoomDragState.track.releasePointerCapture?.(event.pointerId);
  zoomDragState = null;
  invalidateHud();
}

function handleZoomKeydown(event) {
  const track = event.target.closest("[data-zoom-track], [data-ui-scale-track]");
  if (!track) return;
  const isUiScale = track.matches("[data-ui-scale-track]");
  if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
    if (isUiScale) setUiScale(uiScale - UI_SCALE_STEP, true);
    else setGameZoom(gameZoom - GAME_ZOOM_STEP, true);
  } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
    if (isUiScale) setUiScale(uiScale + UI_SCALE_STEP, true);
    else setGameZoom(gameZoom + GAME_ZOOM_STEP, true);
  } else if (event.key === "Home") {
    if (isUiScale) setUiScale(UI_SCALE_MIN, true);
    else setGameZoom(GAME_ZOOM_MIN, true);
  } else if (event.key === "End") {
    if (isUiScale) setUiScale(UI_SCALE_MAX, true);
    else setGameZoom(GAME_ZOOM_MAX, true);
  } else return;
  event.preventDefault();
  event.stopPropagation();
}

function handleHudEscapeKeydown(event) {
  if (event.key !== "Escape" && event.key !== "Esc") return;
  if (state.uiScreen === UI_SCREEN.tutorialRestart) {
    handleHudCommand("tutorial-restart-cancel");
  } else if (state.tutorialOpen) {
    skipTutorial();
  } else if (state.storyIntroOpen) {
    skipStoryIntro();
  } else if (state.uiScreen === UI_SCREEN.options || state.uiScreen === UI_SCREEN.debug || state.uiScreen === UI_SCREEN.credits || state.paused) {
    togglePauseScreen();
  } else {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
}

function handleHudCommandPointerDown(event) {
  const button = event.target.closest("[data-command]");
  const command = button?.getAttribute("data-command") || "";
  const immediateCommand = command.startsWith("power:")
    || command.startsWith("processor-queue:")
    || command.startsWith("craft-kit-queue:")
    || command === "processor-unlimited"
    || command === "craft-kit-unlimited"
    || command === "processor-abort"
    || command === "craft-kit-abort"
    || command === "auto-fire"
    || command === "evasive"
    || command === "galaxy"
    || command === "galaxy-close"
    || command === "galaxy-event-open"
    || command === "galaxy-event-close"
    || command === "shop-open"
    || command === "shop-close"
    || command === "power-close";
  if (!immediateCommand) return;
  if (button.disabled) return;
  if (event.isTrusted) unlockAudio();
  sfx("click");
  handleHudCommand(command);
  suppressPointerCommandClick = command;
  suppressPointerCommandClickUntil = performance.now() + 800;
  event.preventDefault();
  event.stopPropagation();
}

function gameInit() {
  hud = document.querySelector("#hud");
  applyUiScale();
  setDebugKey("F8");
  setDebugWatermark(false);
  setGLEnable(false);
  bindKeyboard();
  bindInventoryInteractions();
  bindPopupDragging();
  hud.addEventListener("input", handleHudInput);
  hud.addEventListener("pointerdown", handleHudCommandPointerDown);
  hud.addEventListener("pointerdown", startZoomDrag);
  window.addEventListener("pointermove", updateZoomDrag);
  window.addEventListener("pointerup", finishZoomDrag);
  window.addEventListener("pointercancel", finishZoomDrag);
  hud.addEventListener("keydown", handleHudEscapeKeydown);
  hud.addEventListener("keydown", handleZoomKeydown);
  hud.addEventListener("click", (event) => {
    if (event.target.closest(".inventory-slot")) return;
    const button = event.target.closest("[data-command]");
    if (!button) return;
    const command = button.getAttribute("data-command");
    if (command === suppressPointerCommandClick && performance.now() <= suppressPointerCommandClickUntil) {
      suppressPointerCommandClick = "";
      suppressPointerCommandClickUntil = 0;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (performance.now() > suppressPointerCommandClickUntil) {
      suppressPointerCommandClick = "";
      suppressPointerCommandClickUntil = 0;
    }
    if (event.isTrusted) unlockAudio();
    sfx("click");
    handleHudCommand(command);
  });
  document.querySelector("#app").addEventListener("pointerdown", (event) => {
    if (event.target.closest("#hud")) return;
    handleWorldClick(event);
  });
  setCanvasFixedSize(vec2(window.innerWidth, window.innerHeight));
  applyCamera();
  setObjectDefaultDamping(0.96);
  setObjectDefaultFriction(0.3);
  resetGame();
  applyScenarioFromUrl();
  window.__routineDriftDebug = {
    getState: () => ({
      shipDrill: currentShipDrill()?.id ?? null,
      mode: state.mode,
      uiScreen: state.uiScreen,
      paused: state.paused,
      outcome: state.outcome,
      player: { x: state.player.x, y: state.player.y },
      pathLength: state.path.length,
      pendingAction: state.pendingAction,
      task: state.task ? { ...state.task } : null,
      bulkheadClosed: { ...state.bulkheadClosed },
      bulkheadClosing: JSON.parse(JSON.stringify(state.bulkheadClosing ?? {})),
      roomStates: JSON.parse(JSON.stringify(state.roomStates)),
      oxygenTunnelTimer: state.oxygenTunnelTimer,
      systemHp: { ...state.systemHp },
      crewStatus: JSON.parse(JSON.stringify(state.crewStatus)),
      inventory: { ...state.inventory },
      scrap: state.scrap,
      metal: state.metal,
      parts: state.parts,
      scrapProcessor: { ...state.scrapProcessor },
      patchKitCrafter: { ...state.patchKitCrafter },
      research: JSON.parse(JSON.stringify(state.research)),
      installedUpgrades: installedUpgrades().map((def) => def.id),
      upgradeCharges: JSON.parse(JSON.stringify(state.upgradeCharges ?? {})),
      upgradePopup: JSON.parse(JSON.stringify(state.upgradePopup ?? {})),
      inventorySlots: {
        character: JSON.parse(JSON.stringify(activeCrewInventory())),
        storageCrates: JSON.parse(JSON.stringify(state.storageCrates)),
        deviceSlots: JSON.parse(JSON.stringify(state.deviceSlots)),
      },
      inventoryOpen: state.inventoryOpen,
      processorOpen: state.processorOpen,
      craftingOpen: state.craftingOpen,
      storageOpen: state.storageOpen,
      activeStorageCrate: state.activeStorageCrate,
      popupPositions: JSON.parse(JSON.stringify(state.popupPositions)),
      optionsOpen: state.optionsOpen,
      debugOpen: state.debugOpen,
      creditsOpen: state.creditsOpen,
      storyIntroOpen: state.storyIntroOpen,
      tutorialOpen: state.tutorialOpen,
      tutorialSlide: state.tutorialSlide,
      tutorialResumeOnClose: state.tutorialResumeOnClose,
      tutorialPreview: state.tutorialPreview,
      display: {
        gameZoom,
        gameZoomPercent: gameZoomPercent(),
        uiScale,
        uiScalePercent: uiScalePercent(),
        cameraWorldScale,
      },
      galaxyOpen: state.galaxyOpen,
      galaxyDestinationId: state.galaxyDestinationId,
      galaxyEvent: state.galaxyEvent ? JSON.parse(JSON.stringify(state.galaxyEvent)) : null,
      galaxyShop: state.galaxyShop ? JSON.parse(JSON.stringify(state.galaxyShop)) : null,
      powerOpen: state.powerOpen,
      power: {
        ...state.power,
        reactorOutput: reactorOutput(),
        baseReactorOutput: baseReactorOutput(),
        reactorBoostBonus: activeReactorBoostBonus(),
        reactorBoostTimer: state.reactorBoostTimer,
        shieldBoostBonus: activeShieldBoostBonus(),
        shieldBoostTimer: state.shieldBoostTimer,
        engineBoostBonus: activeEngineBoostBonus(),
        engineBoostTimer: state.engineBoostTimer,
        used: powerUsed(),
        projectedUsed: projectedPowerUsed(),
        transferActive: state.powerTransferActive ? { ...state.powerTransferActive } : null,
        transferQueue: JSON.parse(JSON.stringify(state.powerTransferQueue ?? [])),
        autoFire: state.autoFire,
      },
      autoFireDelayTimer: state.autoFireDelayTimer,
      heavyBreachWarning: {
        timer: state.heavyBreachWarningTimer,
        duration: state.heavyBreachWarningDuration,
        system: state.heavyBreachWarningSystem,
      },
      galaxy: JSON.parse(JSON.stringify(state.galaxy)),
      fx: {
        particles: state.particles.length,
        impactRings: state.impactRings.length,
        shake: state.shake,
        shakeTimer: state.shakeProfile.timer,
        hitStopTimer: state.hitStopTimer,
        crewHitFlash: state.crewHitFlash,
      },
      breach: state.breach ? { ...state.breach } : null,
      breachInputCooldown: state.breachInputCooldown,
      weakSeals: JSON.parse(JSON.stringify(state.weakSeals)),
      enemy: enemySnapshot(),
    }),
    moveTo: (x, y) => setPathToCell({ x, y }, ""),
    command: (command) => {
      handleHudCommand(command);
      return true;
    },
    setCrew: (roleOrIndex) => {
      const index = typeof roleOrIndex === "number"
        ? roleOrIndex
        : crewRoles.findIndex((role) => role.key === roleOrIndex || role.name === roleOrIndex || role.role === roleOrIndex);
      if (index < 0) return false;
      state.selectedCrew = clamp(index, 0, crewRoles.length - 1);
      return currentCrew();
    },
    selectGalaxyNode: (id) => selectGalaxyNode(id),
    clickSystem: (key) => {
      const system = systems.find((entry) => entry.key === key);
      return system ? setPathToCell({ x: system.x, y: system.y }, "interact") : false;
    },
    openPilotPower: () => {
      const pilotConsole = systems.find((system) => system.key === "pilot");
      if (pilotConsole) state.player = cellCenter(pilotConsole.x, pilotConsole.y);
      interact();
      return state.powerOpen;
    },
    toggleBulkhead: (id) => {
      const bulkhead = bulkheads.find((entry) => entry.id === id);
      if (!bulkhead) return false;
      toggleBulkhead(bulkhead);
      return true;
    },
    spawnBreach: (roomName = "", severity = "") => {
      spawnBreach(roomName, severity);
      return state.breach ? { ...state.breach } : null;
    },
    weakSeals: () => JSON.parse(JSON.stringify(state.weakSeals)),
    addCarriedItem: (item, amount = 1) => addInventoryItem(item, amount, "character"),
    tickScrapProcessor: (seconds = 1) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) {
        updateScrapProcessor(1 / 60);
        updatePatchKitCrafter(1 / 60);
        updateResearch(1 / 60);
        tryStartQueuedCraftingJobs();
      }
      return { ...state.scrapProcessor };
    },
    tickPatchKitCrafter: (seconds = 1) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) {
        updateScrapProcessor(1 / 60);
        updatePatchKitCrafter(1 / 60);
        updateResearch(1 / 60);
        tryStartQueuedCraftingJobs();
      }
      return { ...state.patchKitCrafter };
    },
    breachMetrics: (severity = "hole") => ({
      severity,
      align: breachAlignmentMultiplier(severity),
      weld: breachWeldMultiplier(severity),
      leak: baseBreachLeakRate(severity),
    }),
    activeBreachLeak: () => breachLeakRate(state.breach),
    breachStep: (step) => {
      if (step === "align") return alignBreachRig();
      if (step === "clamp") return clampBreachRig();
      if (step === "weld") return weldBreachRig();
      return advanceBreachRepairStep();
    },
    setBreachAlignTiming: ({ cursor = 0.5, target = 0.5, direction = 1 } = {}) => {
      if (!state.breach) return null;
      state.breach.alignCursor = clamp(cursor, 0, 1);
      state.breach.alignTarget = clamp(target, 0, 1);
      state.breach.alignDirection = direction >= 0 ? 1 : -1;
      return {
        cursor: state.breach.alignCursor,
        direction: state.breach.alignDirection,
        target: state.breach.alignTarget,
        width: alignTargetWidth(),
      };
    },
    clampBreach: (index = null) => clampBreachRig(index),
    tickBreachMinigame: (seconds = 1) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) updateBreachMinigame(1 / 60);
      return state.breach ? { ...state.breach } : null;
    },
    prepareBreachFinalChoice: (roomName = "Bridge", severity = "hole") => {
      if (!state.breach) spawnBreach(roomName, severity);
      if (!state.breach) return null;
      state.player = cellCenter(state.breach.x, state.breach.y);
      state.breach.alignment = 100;
      state.breach.clamps = 4;
      state.breach.clampOrder = [0, 1, 2, 3];
      state.breach.lockedClamps = [0, 1, 2, 3];
      state.breach.nextClamp = 3;
      state.breach.weld = 100;
      state.breach.patched = true;
      state.breach.sealed = true;
      state.breach.finalChoice = true;
      stopBreachSound();
      return { ...state.breach };
    },
    prepareBreachWeldReady: (roomName = "Bridge", severity = "hole", weld = 96) => {
      if (!state.breach) spawnBreach(roomName, severity);
      if (!state.breach) return null;
      state.player = cellCenter(state.breach.x, state.breach.y);
      state.breach.alignment = 100;
      state.breach.clamps = 4;
      state.breach.clampOrder = [0, 1, 2, 3];
      state.breach.lockedClamps = [0, 1, 2, 3];
      state.breach.nextClamp = 3;
      state.breach.weld = clamp(weld, 0, 100);
      state.breach.patched = true;
      state.breach.sealed = true;
      state.breach.finalChoice = false;
      stopBreachSound();
      return { ...state.breach };
    },
    finishBreachWeakSeal: () => finishBreachWeakSeal(),
    finishBreachWithPatchKit: () => finishBreachWithPatchKit(),
    setWeakSeals: (seals = []) => {
      state.weakSeals = seals.map((seal) => ({
        x: seal.x,
        y: seal.y,
        room: seal.room,
        severity: seal.severity && BREACH_SEVERITIES.includes(seal.severity) ? seal.severity : "hole",
        reopened: Boolean(seal.reopened),
      }));
      return JSON.parse(JSON.stringify(state.weakSeals));
    },
    forceCombatHit: () => {
      if (!state.enemy) startCombat(false);
      state.weaponCharge = 100;
      fireWeapon(true);
      state.shieldHitFlash = 1.2;
      state.weaponFlash = 1.4;
      return {
        enemy: enemySnapshot(),
        shieldHitFlash: state.shieldHitFlash,
        weaponFlash: state.weaponFlash,
      };
    },
    startCombat: (enemyType = false) => {
      saveCurrentMusicPosition();
      state.enemy = null;
      startCombat(enemyType);
      return enemySnapshot();
    },
    setWeaponCharge: (charge = 100) => {
      state.weaponCharge = clamp(charge, 0, 100);
      return state.weaponCharge;
    },
    tickCombat: (seconds = 1) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) updateCombat(1 / 60);
      return {
        enemy: enemySnapshot(),
        autoFireDelayTimer: state.autoFireDelayTimer,
        breach: state.breach ? { ...state.breach } : null,
        heavyBreachWarningTimer: state.heavyBreachWarningTimer,
      };
    },
    enemyAttack: (enemyType = false) => {
      if (!state.enemy) startCombat(enemyType);
      const damage = state.enemy?.damage ?? (state.enemy?.heavy ? balance.enemyHeavyDamage : balance.enemyStandardDamage);
      const system = applyEnemyHit(damage, Boolean(state.enemy?.heavy));
      return { enemy: enemySnapshot(), system: system?.key ?? "", breach: state.breach ? { ...state.breach } : null };
    },
    queueHeavyWarning: (systemKey = "shields") => queueHeavyEnemyBreachWarning(systemKey),
    createHeavyBreach: (systemKey = "shields") => createHeavyEnemyBreachNearSystem(systemKey),
    clearBreach: () => {
      stopBreachSound();
      state.breach = null;
      state.breachTimer = 0;
      state.heavyBreachWarningTimer = 0;
      state.heavyBreachWarningDuration = 0;
      state.heavyBreachWarningSystem = "";
      return true;
    },
    clearCombat: () => {
      saveCurrentMusicPosition();
      state.enemy = null;
      state.autoFireDelayTimer = 0;
      state.heavyBreachWarningTimer = 0;
      state.heavyBreachWarningDuration = 0;
      state.heavyBreachWarningSystem = "";
      updateMusicAsset();
      return true;
    },
    grantResources: ({ scrap = 0, metal = 0, parts = 0, patchKits = 0, medGel = 0, researchData = 0, research_data = 0 } = {}) => {
      if (scrap) addInventoryItem("scrap", scrap, "character");
      if (metal) addInventoryItem("metal", metal, "character");
      if (parts) addInventoryItem("parts", parts, "storage");
      if (patchKits) addInventoryItem("patch_kit", patchKits, "character");
      if (medGel) addInventoryItem("med_gel", medGel, "character");
      if (researchData || research_data) addInventoryItem("research_data", researchData + research_data, "character");
      return true;
    },
    openStorageCrate: (index = 0) => openStorageCrate(index, { force: true }),
    closeStorageCrate: () => closeStorageCrate(),
    transferToStorage: (item = "") => transferFirstItem(activeCrewInventory(), activeStorageSlots(), item),
    pullFromStorage: (item = "") => transferFirstItem(activeStorageSlots(), activeCrewInventory(), item),
    transferStack: (fromSource, fromIndex, toSource, toIndex) => transferStackBetween(slotRef(fromSource, fromIndex), slotRef(toSource, toIndex)),
    doubleClickSlot: (source, index) => handleInventoryDoubleClick(source, index),
    setPopupPosition: (id, x, y) => {
      state.popupPositions[id] = { x, y };
      invalidateHud();
      updateHud();
      return true;
    },
    setGameZoom: (value) => {
      setGameZoom(value, true);
      updateHud();
      return { gameZoom, gameZoomPercent: gameZoomPercent(), cameraWorldScale };
    },
    setUiScale: (value) => {
      setUiScale(value, true);
      updateHud();
      return { uiScale, uiScalePercent: uiScalePercent() };
    },
    loadProcessor: () => loadScrapProcessor(),
    startProcessor: () => startScrapProcessor(),
    unloadProcessor: () => unloadScrapProcessor(),
    setProcessorSlots: ({ input1 = 0, input2 = 0, output1 = 0, output2 = 0, slots = null } = {}) => {
      state.deviceSlots.scrapProcessorInventory = createSlots(4);
      const machineSlots = scrapProcessorInventorySlots();
      if (Array.isArray(slots)) {
        slots.slice(0, 4).forEach((slot, index) => {
          if (slot?.item && slot.amount > 0) addItemToSlots([machineSlots[index]], slot.item, slot.amount);
        });
      } else {
        if (input1 > 0) addItemToSlots([machineSlots[0]], "scrap", input1);
        if (input2 > 0) addItemToSlots([machineSlots[1]], "scrap", input2);
        if (output1 > 0) addItemToSlots([machineSlots[2]], "metal", output1);
        if (output2 > 0) addItemToSlots([machineSlots[3]], "metal", output2);
      }
      state.scrapProcessor.active = false;
      state.scrapProcessor.progress = 0;
      state.scrapProcessor.outputBlocked = false;
      refreshResourceTotals();
      return true;
    },
    setResearchSlots: ({ researchData = 0, research_data = 0, slots = null } = {}) => {
      state.deviceSlots.researchInventory = createSlots(4);
      const machineSlots = researchInventorySlots();
      if (Array.isArray(slots)) {
        slots.slice(0, 4).forEach((slot, index) => {
          if (slot?.item === "research_data" && slot.amount > 0) addItemToSlots([machineSlots[index]], "research_data", slot.amount);
        });
      } else if (researchData > 0 || research_data > 0) {
        addItemToSlots(machineSlots, "research_data", researchData + research_data);
      }
      refreshResourceTotals();
      return JSON.parse(JSON.stringify(machineSlots));
    },
    addResearchData: (amount = 1) => {
      const leftover = addItemToSlots(researchInventorySlots(), "research_data", Math.max(0, amount));
      refreshResourceTotals();
      return { slots: JSON.parse(JSON.stringify(researchInventorySlots())), leftover };
    },
    lootAmount: (base = 1, item = "scrap") => lootAmount(base, item),
    combatDodgeChance: () => combatDodgeChance(),
    damageSystem: (key = "shields", amount = 100) => {
      damageSystem(key, amount);
      return {
        key,
        hp: systemHealth(key),
        charges: JSON.parse(JSON.stringify(state.upgradeCharges ?? {})),
      };
    },
    tickProcessor: (seconds = 6) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) updateScrapProcessor(1 / 60);
      return { ...state.scrapProcessor };
    },
    startFireResearch: () => startFireInsulationResearch(),
    startResearch: (id = "fireInsulation") => startResearch(id),
    unlockUpgrade: (id = "fireInsulation") => {
      const def = UPGRADE_DEF_BY_ID[id];
      if (!def) return false;
      const research = researchEntry(id);
      research.unlocked = true;
      research.active = false;
      research.progress = 1;
      resetUpgradeCharges();
      invalidateHud();
      return JSON.parse(JSON.stringify(state.research));
    },
    resetUpgradeCharges: () => {
      resetUpgradeCharges();
      return JSON.parse(JSON.stringify(state.upgradeCharges));
    },
    tickResearch: (seconds = 8) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) updateResearch(1 / 60);
      return JSON.parse(JSON.stringify(state.research));
    },
    tickTask: (seconds = 2) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) updateTask(1 / 60);
      return state.task ? { ...state.task } : null;
    },
    tickCrew: (seconds = 1) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) {
        updateCrew(1 / 60);
        updateMedDeviceRevive(1 / 60);
      }
      return JSON.parse(JSON.stringify(state.crewStatus));
    },
    medbayReviveState: () => ({
      timer: state.medbayReviveTimer,
      noticeCooldown: state.medbayReviveNoticeCooldown,
      ready: medDeviceHasPower(),
      downIndex: firstDownCrewIndex(),
    }),
    setOxygen: (value = 100) => {
      state.oxygen = clamp(value, 0, 100);
      return state.oxygen;
    },
    setRoomOxygen: (roomName = getRoomAtCell(currentPlayerCell().x, currentPlayerCell().y), value = 100) => {
      if (!roomName) return null;
      setRoomState(roomName, { oxygen: clamp(value, 0, 100) });
      return { room: roomName, ...getRoomState(roomName) };
    },
    oxygenReadout: () => {
      const cell = currentPlayerCell();
      const room = getRoomAtCell(cell.x, cell.y);
      const oxygen = currentRoomOxygen();
      return {
        room,
        oxygen,
        damageRate: roomOxygenDamageRate(oxygen),
        damagePerSecond: (currentCrewStatus()?.maxHp ?? crewMaxHp(currentCrewStatus())) * roomOxygenDamageRate(oxygen),
        secondsFromFullHp: roomOxygenDamageRate(oxygen) > 0 ? 1 / roomOxygenDamageRate(oxygen) : null,
        tunnelTimer: state.oxygenTunnelTimer,
        tunnel: activeRoomOxygenTunnel(),
      };
    },
    completeReactorBoost: (crewIndex = state.selectedCrew) => {
      const previousCrew = state.selectedCrew;
      state.selectedCrew = clamp(crewIndex, 0, crewRoles.length - 1);
      const before = reactorOutput();
      state.task = { type: "reactor", label: "Boost reactor", timer: 0, duration: 2.4 };
      updateTask(0);
      const result = {
        before,
        after: reactorOutput(),
        bonus: activeReactorBoostBonus(),
        timer: state.reactorBoostTimer,
        crew: currentCrew().key,
      };
      state.selectedCrew = previousCrew;
      return result;
    },
    clearReactorBoost: () => {
      state.reactorBoostTimer = 0;
      state.reactorBoostBonus = 0;
      return true;
    },
    tickPower: (seconds = 1) => {
      const steps = Math.ceil(seconds * 60);
      for (let i = 0; i < steps; i += 1) {
        updatePowerTransfers(1 / 60);
        updatePower(1 / 60);
      }
      return {
        output: reactorOutput(),
        bonus: activeReactorBoostBonus(),
        timer: state.reactorBoostTimer,
        transferActive: state.powerTransferActive ? { ...state.powerTransferActive } : null,
        transferQueue: JSON.parse(JSON.stringify(state.powerTransferQueue ?? [])),
        reactor: { bonus: activeReactorBoostBonus(), timer: state.reactorBoostTimer },
        shields: { bonus: activeShieldBoostBonus(), timer: state.shieldBoostTimer },
        engines: { bonus: activeEngineBoostBonus(), timer: state.engineBoostTimer, dodge: activeEngineDodgeBonus() },
        evasive: { bonus: activeEvasiveDodgeBonus(), timer: state.power.evasiveTimer },
      };
    },
    fireMitigationFactor: () => fireMitigationFactor(),
    adjustPower: (key, delta) => adjustPower(key, delta),
    evasiveManeuver: () => triggerEvasiveManeuver(),
    injureCrew: (index = 0, amount = 10) => injureCrew(index, amount),
    healCrew: (amount = 10) => healCrew(amount),
    craftPatchKit: () => craftPatchKit(),
    craftParts: () => craftParts(),
    usePatchKit: () => usePatchKit(),
    audioState: () => ({
      soundEnabled,
      audioUnlocked,
      hasContext: Boolean(audioContext),
      contextState: audioContext?.state ?? "none",
      profile: AUDIO_PROFILE,
      hasAssetAudio: Boolean(AUDIO_MUSIC.peace && AUDIO_SFX.click),
      musicCatalog: AUDIO_MUSIC,
      musicTrackIndexByKey,
      musicResumeStateByKey,
      sfxCatalog: Object.keys(AUDIO_SFX),
      currentMusicKey,
      currentMusicSource,
      currentMusicRequestedStartTime,
      breachSoundActive: Boolean(breachSoundPlayer),
      sfxVolume,
      musicVolume,
      sfxLastNonzeroVolume,
      musicLastNonzeroVolume,
      alarmActive: audioAlarmActive(),
      processorLoopActive: Boolean(state.scrapProcessor.active),
    }),
    testSound: (name = "click") => sfx(name),
    toggleSound: () => {
      soundEnabled = !soundEnabled;
      return soundEnabled;
    },
  };
  window.addEventListener("resize", () => {
    setCanvasFixedSize(vec2(window.innerWidth, window.innerHeight));
    applyCamera();
    applyUiScale();
    clampOpenPopupsToViewport();
    invalidateHud();
  });
}

function gameUpdate() {
  const rawDt = 1 / 60;
  if (state.hitStopTimer > 0) state.hitStopTimer = Math.max(0, state.hitStopTimer - rawDt);
  const dt = state.hitStopTimer > 0 ? rawDt * 0.18 : rawDt;
  updateInput(dt);
  pressedKeys.clear();
  if (state.mode === "playing" && !state.paused) {
    if (state.routeFeedback) {
      state.routeFeedback.timer -= rawDt;
      if (state.routeFeedback.timer <= 0) state.routeFeedback = null;
    }
    updateDirector(dt);
    updateTask(dt);
    updateBreachMinigame(dt);
    updatePowerTransfers(dt);
    updatePower(dt);
    updateCombat(dt);
    updateScrapProcessor(dt);
    updatePatchKitCrafter(dt);
    updateResearch(dt);
    tryStartQueuedCraftingJobs();
    updateBulkheadClosing(dt);
    updateHazards(dt);
    updateCrew(dt);
    updateMedDeviceRevive(dt);
    const lesson = currentShipDrill();
    if (lesson?.done?.()) advanceShipDrill(lesson.id);
    closePanelsOutOfRange();
    updateAudio(dt);
    updateGameFx(dt);
    if (state.rewardTimer > 0) state.rewardTimer -= dt;
    if (state.shieldHitFlash > 0) state.shieldHitFlash -= dt;
    if (state.hullHitFlash > 0) state.hullHitFlash -= dt;
    if (state.crewHitFlash > 0) state.crewHitFlash -= dt;
    if (state.weaponFlash > 0) state.weaponFlash -= dt;
    if (state.hull <= 0) {
      endRun("loss", "Run failed. Ship systems collapsed.");
    }
  }
  updatePrompt();
  updateHud();
}

function gameUpdatePost() {}

function drawStarfield() {
  if (!balance.starfield) return;
  for (const star of STARFIELD) {
    const pulse = 0.72 + Math.sin(time * star.twinkle + star.x) * 0.28;
    drawRect(vec2(star.x, star.y), vec2(star.size, star.size), new Color(0.62, 0.84, 1, star.alpha * pulse));
  }
}

function drawWallEdges(shake) {
  const outer = new Color(0.68, 0.73, 0.8, 0.95);
  const inner = new Color(0.09, 0.12, 0.15);
  const shadow = new Color(0.045, 0.07, 0.09, 0.58);
  const sides = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (let y = 0; y < GRID_H; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      if (SHIP_MAP[y][x] !== "#") continue;
      const isOuter = sides.some(([dx, dy]) => (SHIP_MAP[y + dy]?.[x + dx] ?? " ") === " ");
      const color = isOuter ? outer : inner;
      const width = isOuter ? 0.075 : 0.052;
      const p = renderCellCenter(x, y).add(shake);
      for (const [dx, dy] of sides) {
        const neighbor = SHIP_MAP[y + dy]?.[x + dx];
        if (neighbor === "#") continue;
        const normal = vec2(dx, -dy);
        if (neighbor === ".") {
          drawRect(p.add(normal.scale(0.55)), dx ? vec2(0.1, 1) : vec2(1, 0.1), shadow);
        }
        drawRect(p.add(normal.scale(0.5)), dx ? vec2(width, 1) : vec2(1, width), color);
      }
    }
  }
}

function drawBulkheads(shake) {
  const activeDoor = activeBulkheadInteraction();
  const steelEdge = new Color(0.067, 0.085, 0.105);
  const steel = new Color(0.25, 0.29, 0.33);
  const steelLight = new Color(0.40, 0.45, 0.49);
  const brass = new Color(0.62, 0.48, 0.27);
  const brassLight = new Color(0.78, 0.65, 0.38);
  const threshold = new Color(0.13, 0.17, 0.19, 0.82);
  const textOutline = new Color(0.02, 0.03, 0.04, 0.9);
  const hintSize = Math.max(0.2, 11 / cameraWorldScale);
  for (const bulkhead of bulkheads) {
    const closing = bulkheadIsClosing(bulkhead);
    const closed = bulkheadIsClosed(bulkhead);
    const linked = bulkheadLinksActiveBreach(bulkhead);
    const pressureWarning = bulkhead.rooms.some((roomName) => getRoomState(roomName).pressure < 92);
    const statusLight = closed
      ? new Color(1, 0.26, 0.23, 0.95)
      : linked || pressureWarning || closing
        ? new Color(1, 0.67, 0.32, 0.95)
        : new Color(0.54, 0.86, 0.8, 0.85);
    const span = bulkhead.cells.length;
    const [first] = bulkhead.cells;
    const last = bulkhead.cells[span - 1];
    const center = renderCellCenter((first.x + last.x) / 2, (first.y + last.y) / 2).add(shake);
    const along = bulkhead.vertical ? vec2(0, 1) : vec2(1, 0);
    const across = vec2(along.y, along.x);
    const part = (side, offset, width, depth, color) => {
      const size = bulkhead.vertical ? vec2(width, depth) : vec2(depth, width);
      drawRect(center.add(across.scale(side)).add(along.scale(offset)), size, color);
    };

    part(0, -0.37, span - 0.28, 0.046, threshold);
    const progress = bulkheadCloseProgress(bulkhead);
    const halfSpan = (span - 0.12) / 2;
    const leafWidth = halfSpan * progress * progress * (3 - 2 * progress);
    if (leafWidth > 0) {
      for (const side of [-1, 1]) {
        const leafCenter = side * (halfSpan - leafWidth / 2);
        part(leafCenter, 0, leafWidth, 0.66, steelEdge);
        const faceWidth = leafWidth - 0.075;
        if (faceWidth > 0) {
          part(leafCenter, 0, faceWidth, 0.58, steel);
          part(leafCenter, 0.26, faceWidth, 0.044, steelLight);
          part(leafCenter, 0, faceWidth, 0.07, steelEdge);
        }
      }
    }
    if (closed) {
      part(0, 0, 0.24, 0.19, steelEdge);
      part(0, 0, 0.13, 0.09, brass);
    }

    for (const side of [-1, 1]) {
      const jamb = side * (span / 2 - 0.09);
      part(jamb, 0, 0.20, 0.89, steelEdge);
      part(jamb, 0, 0.13, 0.82, steel);
      part(jamb - side * 0.04, 0, 0.03, 0.64, steelLight);
      for (const end of [-1, 1]) {
        part(jamb, end * 0.36, 0.16, 0.11, brass);
        part(jamb, end * 0.36 + 0.027, 0.12, 0.028, brassLight);
      }
      part(jamb, 0, 0.10, 0.23, steelEdge);
      part(jamb, 0, 0.043, 0.16, statusLight);
    }

    if (state.routeFeedback?.bulkheadId === bulkhead.id) {
      const timer = state.routeFeedback.timer;
      const alpha = clamp(timer / 0.28, 0, 1) * (0.80 + 0.20 * Math.sin(timer * 16));
      const marker = new Color(1, 0.74, 0.37, alpha);
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          part(side * (span / 2 + 0.05), end * 0.46, 0.054, 0.19, marker);
          part(side * (span / 2 - 0.03), end * 0.54, 0.21, 0.054, marker);
        }
      }
    }

    if (activeDoor?.bulkhead === bulkhead) {
      const cell = activeDoor.cell;
      const p = renderCellCenter(cell.x, cell.y).add(shake);
      const hintSide = state.player.y < cell.y + 0.3 ? -1 : 1;
      const hintOffset = 0.64 + Math.max(0.36, 13 / cameraWorldScale);
      drawText(`[E] ${bulkheadActionLabel(bulkhead)}`, p.add(vec2(0, hintSide * hintOffset)), hintSize, new Color(0.91, 0.99, 1), 0.035, textOutline);
    }
  }
}

function drawRouteLights(shake) {
  const feedback = state.routeFeedback;
  if (!feedback || feedback.bulkheadId || !state.path.length) return;
  const alpha = clamp(feedback.timer / 0.45, 0, 1);
  const casing = new Color(0.12, 0.12, 0.11, alpha * 0.9);
  const lamp = new Color(0.94, 0.78, 0.48, alpha * 0.95);
  for (const [index, cell] of state.path.entries()) {
    const p = renderPos(cell).add(shake).add(vec2(0, -0.28));
    const destination = index === state.path.length - 1;
    drawRect(p, vec2(destination ? 0.28 : 0.17, 0.13), casing);
    drawRect(p, vec2(destination ? 0.21 : 0.10, 0.056), lamp);
  }
}

function drawCellFrame(sheet, frame, x, y, size = 0.82, tint) {
  drawAtlasFrame(sheet, frame, renderCellCenter(x, y), vec2(size, size), tint);
}

function drawChair(chair, shake) {
  const p = renderCellCenter(chair.x, chair.y).add(shake);
  drawRect(p, vec2(0.54, 0.54), new Color(0.31, 0.25, 0.22));
  drawRect(p, vec2(0.38, 0.36), new Color(0.46, 0.31, 0.25));
  const backOffset = chair.facing === "left" ? vec2(-0.27, 0) : chair.facing === "right" ? vec2(0.27, 0) : vec2(0, 0.27);
  const backSize = chair.facing === "up" ? vec2(0.42, 0.11) : vec2(0.11, 0.42);
  drawRect(p.add(backOffset), backSize, new Color(0.18, 0.16, 0.15));
}

function cellsOnRun(run) {
  const xStep = Math.sign(run.to.x - run.from.x);
  const yStep = Math.sign(run.to.y - run.from.y);
  const steps = Math.max(Math.abs(run.to.x - run.from.x), Math.abs(run.to.y - run.from.y));
  return Array.from({ length: steps + 1 }, (_, index) => ({
    x: run.from.x + xStep * index,
    y: run.from.y + yStep * index,
  }));
}

function drawPipeRun(run, shake) {
  for (const cell of cellsOnRun(run)) {
    if (bulkheadAtCell(cell.x, cell.y)) continue;
    drawAtlasFrame("tiles", FRAME.tiles.pipe, renderCellCenter(cell.x, cell.y).add(shake), vec2(0.62, 0.62), hexColor(run.color, 0.9));
  }
}

function drawWarningStripes(run, shake) {
  for (const cell of cellsOnRun(run)) {
    drawAtlasFrame("tiles", FRAME.tiles.stripe, renderCellCenter(cell.x, cell.y).add(shake), vec2(0.72, 0.72));
  }
}

function drawRepairPlate(plate, shake) {
  const p = renderCellCenter(plate.x, plate.y).add(shake);
  const size = vec2(plate.w, plate.h);
  drawRect(p, size, hexColor(plate.color, 0.78));
  drawLine(p.add(vec2(-size.x / 2, -size.y / 2)), p.add(vec2(size.x / 2, -size.y / 2)), 0.025, new Color(0.9, 0.98, 1, 0.36));
  drawLine(p.add(vec2(-size.x / 2, size.y / 2)), p.add(vec2(size.x / 2, size.y / 2)), 0.025, new Color(0.02, 0.03, 0.04, 0.48));
  for (const offset of [vec2(-0.26, -0.12), vec2(0.26, -0.12), vec2(-0.26, 0.12), vec2(0.26, 0.12)]) {
    drawRect(p.add(offset), vec2(0.055, 0.055), new Color(0.03, 0.035, 0.04, 0.8));
  }
}

function drawScorchMark(mark, shake) {
  const p = renderCellCenter(mark.x, mark.y).add(shake);
  drawRect(p, vec2(mark.w, mark.h), new Color(0.015, 0.015, 0.012, 0.36));
  drawRect(p.add(vec2(0.12, -0.05)), vec2(mark.w * 0.58, mark.h * 0.46), new Color(0.42, 0.12, 0.07, 0.2));
  drawRect(p.add(vec2(-0.18, 0.12)), vec2(mark.w * 0.38, mark.h * 0.32), new Color(0, 0, 0, 0.28));
}

function drawSealedPanel(panel, shake) {
  const p = renderCellCenter(panel.x, panel.y).add(shake);
  drawRect(p, vec2(0.78, 0.68), new Color(0.12, 0.13, 0.14, 0.82));
  drawRect(p, vec2(0.62, 0.46), new Color(0.27, 0.3, 0.32, 0.84));
  drawLine(p.add(vec2(-0.31, -0.23)), p.add(vec2(0.31, 0.23)), 0.045, new Color(0.02, 0.025, 0.03, 0.88));
  drawLine(p.add(vec2(-0.31, 0.23)), p.add(vec2(0.31, -0.23)), 0.045, new Color(0.02, 0.025, 0.03, 0.88));
}

function roomPropFrame(systemKey) {
  const frames = {
    pilot: FRAME.roomProps64.pilotConsole,
    reactor: FRAME.roomProps64.reactorCore,
    medbay: FRAME.roomProps64.medBed,
    weapons: FRAME.roomProps64.weaponConsole,
    life_support: FRAME.roomProps64.lifeSupport,
    engines: FRAME.roomProps64.engines,
  };
  return frames[systemKey];
}

function drawSystemMachine(system, shake) {
  const p = renderCellCenter(system.x, system.y).add(shake);
  const active = 0.72 + Math.sin(time * 4 + system.x) * 0.12;
  const hp = systemHealth(system.key);
  drawRect(p, vec2(0.88, 0.88), new Color(0.02, 0.035, 0.045, 0.78));
  drawRect(p.add(vec2(0, -0.33)), vec2(0.58, 0.1), new Color(0.08, 0.13, 0.16, 0.88));

  if (system.key === "scrap_processor" || system.key === "crafting_table") {
    const frame = system.key === "scrap_processor" ? FRAME.workshop.processorOn : FRAME.workshop.craftingTable;
    drawAtlasFrame("workshop", frame, p, vec2(0.96, 0.96));
  } else {
    const propFrame = roomPropFrame(system.key);
    if (propFrame !== undefined) drawAtlasFrame("roomProps64", propFrame, p, vec2(0.96, 0.96));
    else {
      const atlas = systemAtlas(system);
      drawAtlasFrame(atlas.sheet, atlas.frame, p, vec2(0.72, 0.72));
    }
  }

  if (hp < 99) {
    drawAtlasFrame("systemDamage", systemDamageFrame(system.key, hp), p, vec2(0.72, 0.72), new Color(1, 1, 1, hp <= 0 ? 0.98 : 0.86));
    if (hp < 50) drawRect(p, vec2(0.94, 0.94), new Color(0.85, 0.12, 0.08, hp <= 0 ? 0.36 : 0.16));
  }
  const lightAlpha = hp <= 0 ? 0.2 : active * (0.45 + hp / 180);
  const lightColor = system.kind === "weapon" ? new Color(0.31, 0.77, 1, lightAlpha) : system.kind === "heal" ? new Color(0.41, 0.92, 0.82, lightAlpha) : system.kind === "craft" ? new Color(0.9, 0.7, 0.25, lightAlpha) : new Color(0.48, 1, 0.61, lightAlpha);
  drawRect(p.add(vec2(0.28, 0.28)), vec2(0.16, 0.16), lightColor);
  if (system.key === "scrap_processor") {
    const processor = state.scrapProcessor;
    const ratio = processor.active ? processor.progress : processor.powered ? 0.08 : 0;
    drawRect(p.add(vec2(0, 0.43)), vec2(0.76, 0.08), new Color(0.03, 0.04, 0.05, 0.88));
    drawRect(p.add(vec2(-0.38 + 0.38 * ratio, 0.43)), vec2(0.76 * ratio, 0.08), processor.outputBlocked ? new Color(1, 0.45, 0.25, 0.9) : new Color(1, 0.82, 0.35, 0.9));
  }
  if (!systemDamageImmune(system.key) && hp < 100) {
    const offline = hp <= 0;
    drawText(
      offline ? "OFFLINE" : "DAMAGED",
      p.add(vec2(0, -0.57)),
      offline ? 0.13 : 0.12,
      offline ? new Color(1, 0.58, 0.52) : new Color(1, 0.83, 0.38),
      0.015,
      new Color(0, 0, 0, 0.84),
    );
  }
}

function drawGuideFocus(shake) {
  const tutorial = state.tutorialOpen;
  const lesson = !state.paused && currentShipDrill();
  const targets = tutorial ? (currentTutorialSlide()?.focusSystems ?? []).map(systemByKey)
    : lesson && !state.galaxyOpen ? [shipDrillTarget(lesson)]
    : firstJumpGuideActive() && !state.powerOpen && !state.galaxyOpen ? [systemByKey("pilot")] : [];
  const pulse = tutorial ? 0.5 + Math.sin(time * 5.2) * 0.5 : 0;
  for (const target of targets) {
    if (!target) continue;
    const p = renderCellCenter(target.x, target.y).add(shake);
    const color = new Color(1, 0.86, 0.24, 0.55 + pulse * 0.35);
    const size = 1.26 + pulse * 0.12;
    drawRect(p, vec2(size, size), new Color(1, 0.74, 0.18, 0.08 + pulse * 0.08));
    drawLine(p.add(vec2(-size / 2, -size / 2)), p.add(vec2(size / 2, -size / 2)), 0.045, color);
    drawLine(p.add(vec2(size / 2, -size / 2)), p.add(vec2(size / 2, size / 2)), 0.045, color);
    drawLine(p.add(vec2(size / 2, size / 2)), p.add(vec2(-size / 2, size / 2)), 0.045, color);
    drawLine(p.add(vec2(-size / 2, size / 2)), p.add(vec2(-size / 2, -size / 2)), 0.045, color);
    if (!tutorial) {
      const tip = p.add(vec2(-size / 2 - 0.15, 0));
      const ends = [tip.add(vec2(-0.7, 0)), tip.add(vec2(-0.28, 0.22)), tip.add(vec2(-0.28, -0.22))];
      const outline = new Color(0.05, 0.04, 0.02, 0.95);
      const gold = new Color(1, 0.86, 0.24, 1);
      for (const end of ends) drawLine(end, tip, 0.15, outline);
      for (const end of ends) drawLine(end, tip, 0.075, gold);
    }
  }
}

function drawTutorialPreview(shake) {
  if (!state.tutorialOpen || state.tutorialPreview !== "hazards") return;
  const fireP = renderCellCenter(7, 5).add(shake);
  const breachP = renderCellCenter(19, 10).add(shake);
  const ghost = 0.52 + Math.sin(time * 4.5) * 0.12;
  drawAtlasFrame("fire", FRAME.fire.flameStart + (Math.floor(time * 8) % 8), fireP, vec2(0.78, 0.78), new Color(1, 1, 1, ghost));
  drawRect(fireP, vec2(0.95, 0.95), new Color(1, 0.3, 0.08, 0.12));
  drawText("FIRE", fireP.add(vec2(0, -0.62)), 0.17, new Color(1, 0.86, 0.45, 0.9), 0.012, new Color(0, 0, 0, 0.72));
  drawAtlasFrame("breachStates", FRAME.breach.hole, breachP, vec2(1.02, 1.02), new Color(1, 1, 1, ghost));
  drawRect(breachP, vec2(0.95, 0.95), new Color(0.72, 0.92, 1, 0.16));
  drawText("BREACH", breachP.add(vec2(0, -0.62)), 0.17, new Color(0.72, 0.92, 1, 0.9), 0.012, new Color(0, 0, 0, 0.72));
}

function drawWorldStatusPopup(anchor, title, detail, color, layout) {
  const p = worldToScreen(anchor);
  if (p.x < 0 || p.x > mainCanvas.width || p.y < 0 || p.y > mainCanvas.height) return;

  const margin = 6;
  const padding = 8;
  const titleFont = "bold 13px sans-serif";
  const detailFont = "12px sans-serif";
  const lineHeight = 15;
  const maxTextWidth = mainCanvas.width - 2 * (margin + padding);
  mainContext.save();
  mainContext.setTransform(1, 0, 0, 1, 0, 0);
  mainContext.font = titleFont;
  const titleWidth = mainContext.measureText(title).width;
  mainContext.font = detailFont;
  const lines = [""];
  for (const part of detail.split(" | ")) {
    const index = lines.length - 1;
    const line = lines[index] ? `${lines[index]} | ${part}` : part;
    if (lines[index] && mainContext.measureText(line).width > maxTextWidth) lines.push(part);
    else lines[index] = line;
  }
  const textWidth = Math.max(titleWidth, ...lines.map((line) => mainContext.measureText(line).width));
  const width = Math.ceil(textWidth) + padding * 2;
  const height = 24 + lines.length * lineHeight;
  const x = Math.round(clamp(p.x - width / 2, margin, mainCanvas.width - width - margin));
  if (layout.top === undefined) {
    layout.top = Math.ceil(hud?.querySelector(".topbar")?.getBoundingClientRect().bottom ?? 0) + margin;
    const crew = worldToScreen(renderPos(state.player));
    // Keep the crew sprite and its name clear of the status signs.
    layout.placed.push({
      x: crew.x - cameraWorldScale * 0.45,
      y: crew.y - cameraWorldScale * 0.76,
      width: cameraWorldScale * 0.9,
      height: cameraWorldScale * 1.22,
    });
  }

  const gap = 4;
  const stationOffset = cameraWorldScale * 0.46 + gap;
  const overlap = (y) => layout.placed.find((box) =>
    x < box.x + box.width + gap && x + width + gap > box.x
    && y < box.y + box.height + gap && y + height + gap > box.y);
  let y = Math.round(Math.min(p.y - stationOffset - height, mainCanvas.height - height - margin));
  for (let box; (box = overlap(y));) y = box.y - height - gap;
  if (y < layout.top) {
    y = Math.round(Math.max(layout.top, p.y + stationOffset));
    for (let box; (box = overlap(y));) y = box.y + box.height + gap;
  }
  if (width > mainCanvas.width - margin * 2 || y + height > mainCanvas.height - margin) {
    mainContext.restore();
    return;
  }
  layout.placed.push({ x, y, width, height });

  mainContext.fillStyle = "rgba(5, 11, 16, 0.96)";
  mainContext.fillRect(x, y, width, height);
  mainContext.strokeStyle = new Color(color.r, color.g, color.b, 0.32 + Math.sin(time * 6) * 0.06).toString();
  mainContext.lineWidth = 1;
  mainContext.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  mainContext.fillStyle = color.toString();
  mainContext.fillRect(x + 5, y + height - 4, width - 10, 2);
  mainContext.textAlign = "center";
  mainContext.textBaseline = "middle";
  mainContext.font = titleFont;
  mainContext.fillStyle = "#eef8ff";
  mainContext.fillText(title, x + width / 2, y + 11);
  mainContext.font = detailFont;
  mainContext.fillStyle = color.toString();
  lines.forEach((line, index) => mainContext.fillText(line, x + width / 2, y + 25 + index * lineHeight));
  mainContext.restore();
}

function drawPowerTransferPopup(shake, layout) {
  const popup = state.powerTransferPopup;
  const detail = powerTransferPopupDetail();
  if (!popup || popup.timer <= 0 || !detail) return;
  const system = systems.find((entry) => entry.key === "pilot");
  if (!system) return;
  const color = new Color(0.56, 0.9, 1, 0.96);
  drawWorldStatusPopup(renderCellCenter(system.x, system.y).add(shake), "POWER", detail, color, layout);
}

function drawUpgradePopup(shake, layout) {
  const popup = state.upgradePopup;
  if (!popup || popup.timer <= 0) return;
  const color = new Color(0.62, 1, 0.78, 0.96);
  const detail = `${popup.detail} ${Math.ceil(popup.timer)}s`;
  drawWorldStatusPopup(renderCellCenter(popup.x, popup.y).add(shake), popup.title, detail, color, layout);
}

function drawWorldStatusPopups(shake) {
  const layout = { placed: [] };
  drawPowerTransferPopup(shake, layout);
  drawUpgradePopup(shake, layout);
}

function drawWeakSealMarker(seal, shake) {
  const p = renderCellCenter(seal.x, seal.y).add(shake);
  const pulse = 0.78 + Math.sin(time * 4.5 + seal.x * 0.7 + seal.y * 0.35) * 0.08;
  drawAtlasFrame("breachTiles", weakSealTileFrame(seal), p, vec2(1.02, 1.02), new Color(1, 0.88, 0.58, pulse));
  drawRect(p, vec2(0.86, 0.86), new Color(1, 0.48, 0.12, 0.14));
  drawLine(p.add(vec2(-0.34, -0.18)), p.add(vec2(0.34, 0.18)), 0.04, new Color(1, 0.82, 0.3, 0.84));
  drawLine(p.add(vec2(-0.28, 0.22)), p.add(vec2(0.22, -0.26)), 0.032, new Color(0.22, 0.11, 0.06, 0.72));
}

function drawWeakSeals(shake) {
  for (const seal of state.weakSeals ?? []) {
    if (state.breach && state.breach.x === seal.x && state.breach.y === seal.y && state.breach.room === seal.room) continue;
    drawWeakSealMarker(seal, shake);
  }
}

function storageCrateHasItems(index) {
  const crate = state.storageCrates?.[index];
  return Boolean(crate?.slots?.some((slot) => slot.amount > 0));
}

function drawStorageCrate(crate, shake) {
  const p = renderCellCenter(crate.x, crate.y).add(shake);
  if (crate.storageIndex !== undefined && storageCrateHasItems(crate.storageIndex)) {
    drawAtlasFrame("storageCrateFilled", FRAME.storageCrate.filled, p, vec2(0.72, 0.72));
    return;
  }
  drawAtlasFrame("tiles", FRAME.tiles.crate, p, vec2(0.72, 0.72), hexColor(crate.color, 1));
}

function drawDecorations(shake) {
  for (const scorch of scorchMarks) drawScorchMark(scorch, shake);
  for (const vent of vents) drawAtlasFrame("tiles", FRAME.tiles.vent, renderCellCenter(vent.x, vent.y).add(shake), vec2(0.62, 0.62));
  for (const run of pipeRuns) drawPipeRun(run, shake);
  for (const run of warningStripes) drawWarningStripes(run, shake);
  for (const plate of repairPlates) drawRepairPlate(plate, shake);
  for (const panel of sealedPanels) drawSealedPanel(panel, shake);
  for (const crate of crateStacks) drawStorageCrate(crate, shake);
  for (const chair of chairs) drawChair(chair, shake);
  for (const mark of fadedMarkings) drawText(mark.text, renderPos(vec2(mark.x, mark.y)).add(shake), mark.size, new Color(0.62, 0.72, 0.76, 0.35), 0.012, new Color(0.02, 0.03, 0.04, 0.28));
  drawAtlasFrame("tiles", FRAME.tiles.terminal, renderCellCenter(18, 10).add(shake), vec2(0.68, 0.68), new Color(0.72, 1, 0.96, 0.9));
}

function drawShip() {
  const shake = state.shake > 0 ? vec2(Math.sin(time * 77) * state.shake, Math.cos(time * 91) * state.shake).scale(0.08) : vec2();

  for (let y = 0; y < GRID_H; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      const cell = SHIP_MAP[y][x];
      if (cell === " ") continue;
      const drawPos = renderCellCenter(x, y).add(shake);
      if (cell === "#") {
        const frame = (x + y) % 3 !== 0 ? FRAME.tiles.wallPanel : FRAME.tiles.wallAlt;
        drawRect(drawPos, vec2(1, 1), new Color(0.21, 0.24, 0.28));
        drawAtlasFrame("tiles", frame, drawPos, vec2(1, 1), new Color(1, 1, 1, 0.95));
      } else {
        const roomName = getRoomAtCell(x, y);
        drawRect(drawPos, vec2(1, 1), floorSeam);
        drawRect(drawPos, vec2(0.977, 0.977), roomFloorColors[roomName] ?? defaultFloor);
        if (roomName) {
          const roomState = getRoomState(roomName);
          const stress = clamp((92 - Math.min(roomState.pressure, roomState.oxygen)) / 92, 0, 1);
          if (stress > 0) drawRect(drawPos, vec2(0.94, 0.94), new Color(0.95, 0.12, 0.1, stress * 0.28));
        }
      }
    }
  }

  drawWallEdges(shake);
  drawDecorations(shake);
  drawBulkheads(shake);

  for (const system of systems) {
    drawSystemMachine(system, shake);
  }
  drawRouteLights(shake);

  for (const room of rooms) {
    const [labelX, labelY] = room.labelOffset ?? [0, 0];
    const center = renderPoint(room.x + room.w / 2 + labelX, room.y + room.h / 2 + labelY).add(shake);
    const roomLabel = room.name === "Main Corridor" ? "Main\nCorridor" : room.name;
    const labelSize = room.name === "Main Corridor" ? 0.22 : room.w <= 4 || room.h <= 3 ? 0.28 : 0.34;
    drawText(roomLabel, center, labelSize, new Color(0.78, 0.88, 0.96, 0.78), 0.02, new Color(0.02, 0.03, 0.04, 0.74));
  }

  drawWorldStatusPopups(shake);
  drawWeakSeals(shake);

  if (state.breach) {
    const p = renderCellCenter(state.breach.x, state.breach.y).add(shake);
    const leakFrame = Math.floor(time * 8) % 2 ? FRAME.breachFx.leakA : FRAME.breachFx.leakB;
    const sparkFrame = Math.floor(time * 11) % 2 ? FRAME.breachFx.sparkA : FRAME.breachFx.sparkB;
    drawAtlasFrame("breachTiles", breachTileFrame(state.breach), p, vec2(1.02, 1.02), new Color(1, 1, 1, 0.92));
    drawRect(p, vec2(0.95, 0.95), new Color(1, 0.14, 0.1, 0.75));
    drawAtlasFrame("breachStates", FRAME.breach.hole, p, vec2(1.05, 1.05));
    drawAtlasFrame("breachFx", leakFrame, p.add(vec2(0.26, 0.04)), vec2(0.58, 0.58), new Color(0.78, 0.95, 1, 0.86));
    drawAtlasFrame("breachFx", sparkFrame, p.add(vec2(-0.18, 0.22)), vec2(0.5, 0.5), new Color(1, 0.86, 0.46, 0.88));
    drawLine(p.add(vec2(-0.45, -0.45)), p.add(vec2(0.45, 0.45)), 0.08, new Color(1, 0.95, 0.75, 0.9));
    drawLine(p.add(vec2(-0.45, 0.45)), p.add(vec2(0.45, -0.45)), 0.08, new Color(1, 0.95, 0.75, 0.9));
  }

  for (const [index, fire] of state.fires.entries()) {
    const p = renderCellCenter(fire.x, fire.y).add(shake);
    const flameFrame = FRAME.fire.flameStart + ((Math.floor(time * 10) + index) % 8);
    const smokeFrame = FRAME.fire.smokeStart + ((Math.floor(time * 5) + index) % 4);
    drawAtlasFrame("fire", smokeFrame, p.add(vec2(0, 0.28)), vec2(0.92, 0.92), new Color(0.72, 0.74, 0.76, 0.72));
    drawAtlasFrame("fire", flameFrame, p, vec2(0.78, 0.78), new Color(1, 1, 1, 0.94));
  }

  drawTutorialPreview(shake);
  drawGuideFocus(shake);
}

function drawCrew() {
  const role = currentCrew();
  const p = renderPos(state.player);
  const frame = crewAnimFrame(role.key);
  drawRect(p.add(vec2(0, -0.08)), vec2(0.58, 0.72), hexColor(role.color));
  drawAtlasFrameAt("crew", frame.column, frame.row, p.add(vec2(0, -0.03)), vec2(0.7, 0.7));
  drawRect(p.add(vec2(0, 0.34)), vec2(0.36, 0.2), new Color(0.87, 0.94, 1));
  drawText(role.name, p.add(vec2(0, 0.62)), 0.23, new Color(0.95, 0.98, 1), 0.02, new Color(0, 0, 0));
}

function drawFloaters() {
  for (const ring of state.impactRings) {
    const life = clamp(ring.timer / ring.duration, 0, 1);
    const radius = ring.radius * (1.25 - life * 0.35);
    const p = renderPos(vec2(ring.x, ring.y));
    const color = hexColor(ring.color, life * 0.8);
    drawLine(p.add(vec2(-radius, 0)), p.add(vec2(radius, 0)), 0.025 + life * 0.025, color);
    drawLine(p.add(vec2(0, -radius)), p.add(vec2(0, radius)), 0.025 + life * 0.025, color);
    drawLine(p.add(vec2(-radius * 0.7, -radius * 0.7)), p.add(vec2(radius * 0.7, radius * 0.7)), 0.016 + life * 0.018, color);
    drawLine(p.add(vec2(-radius * 0.7, radius * 0.7)), p.add(vec2(radius * 0.7, -radius * 0.7)), 0.016 + life * 0.018, color);
  }
  for (const floater of state.floaters) {
    const alpha = clamp(floater.timer / floater.duration, 0, 1);
    const p = renderPos(vec2(floater.x, floater.y));
    drawText(floater.text, p, 0.3, hexColor(floater.color, alpha), 0.025, new Color(0, 0, 0, alpha * 0.8));
  }
  for (const particle of state.particles) {
    const alpha = clamp(particle.timer / particle.duration, 0, 1);
    drawRect(renderPos(vec2(particle.x, particle.y)), vec2(particle.size, particle.size), hexColor(particle.color, alpha * 0.95));
  }
}

function drawEnemyView() {
  const x = ENEMY_VIEW_X;
  const y = ENEMY_VIEW_Y;
  drawRect(vec2(x, y), vec2(5.4, 4.4), new Color(0.025, 0.045, 0.07, 0.9));
  drawRect(vec2(x, y + 1.9), vec2(4.8, 0.06), new Color(0.23, 0.9, 1, 0.55));
  drawRect(vec2(x, y - 1.9), vec2(4.8, 0.06), new Color(0.23, 0.9, 1, 0.32));
  for (let i = 0; i < 5; i += 1) {
    const lineY = y - 1.35 + i * 0.55 + (Math.sin(time * 2 + i) * 0.04);
    drawLine(vec2(x - 2.2, lineY), vec2(x + 2.2, lineY), 0.014, new Color(0.22, 0.95, 1, 0.16));
  }
  const title = state.enemy ? (state.enemy.scannerLabel ?? state.enemy.label ?? "ENEMY") : "NO CONTACT";
  drawText(title, vec2(x, y + 2.28), 0.28, new Color(0.86, 0.94, 0.98), 0.015, new Color(0, 0, 0, 0.75));
  if (state.enemy) {
    drawAtlasFrame("enemyTypes", state.enemy.frame ?? FRAME.enemyTypes.corsairRaider, vec2(x, y + 0.25), vec2(4.15, 2.6));
    const sweepX = x - 2.15 + ((time * 1.8) % 4.3);
    drawLine(vec2(sweepX, y - 1.2), vec2(sweepX, y + 1.55), 0.025, new Color(0.26, 1, 0.76, 0.42));
    const ratio = state.enemy.hull / state.enemy.maxHull;
    drawRect(vec2(x, y - 1.6), vec2(4.2, 0.2), new Color(0.2, 0.04, 0.04, 0.85));
    drawRect(vec2(x - 2.1 + 2.1 * ratio, y - 1.6), vec2(4.2 * ratio, 0.2), new Color(1, 0.35, 0.28, 0.9));
    drawText(`${Math.max(0, Math.ceil(state.enemy.hull))}/${state.enemy.maxHull}`, vec2(x, y - 1.9), 0.18, new Color(1, 0.76, 0.72));
  } else {
    drawText("scanner idle", vec2(x, y - 0.2), 0.22, new Color(0.52, 0.68, 0.72, 0.7));
  }
}

function worldToScreenPoint(pos) {
  const world = renderPos(pos);
  return vec2(
    mainCanvas.width / 2 + (world.x - cameraWorldPos.x) * cameraWorldScale,
    mainCanvas.height / 2 - (world.y - cameraWorldPos.y) * cameraWorldScale,
  );
}

function activeRoomOxygenTunnel() {
  if (state.mode !== "playing" || state.paused) return null;
  const crew = currentCrewStatus();
  if (!crew || crew.hp <= 0 || !crewNeedsOxygen(crew)) return null;
  const oxygen = currentRoomOxygen();
  const damageRate = roomOxygenDamageRate(oxygen);
  if (damageRate <= 0) return null;
  crew.maxHp = crewMaxHp(crew);
  const remainingSeconds = crew.maxHp > 0 ? crew.hp / (crew.maxHp * damageRate) : 0;
  const exposureProgress = clamp((state.oxygenTunnelTimer ?? 0) / OXYGEN_TUNNEL_RAMP_DURATION, 0, 1);
  const dangerProgress = clamp(1 - remainingSeconds / OXYGEN_TUNNEL_RAMP_DURATION, 0, 1);
  const oxygenCue = clamp((ROOM_OXYGEN_SLOW_DAMAGE_THRESHOLD - oxygen) / (ROOM_OXYGEN_SLOW_DAMAGE_THRESHOLD - ROOM_OXYGEN_CRITICAL_THRESHOLD), 0, 1);
  const rawIntensity = Math.max(exposureProgress, dangerProgress, oxygenCue * 0.18);
  return {
    oxygen,
    damageRate,
    remainingSeconds,
    exposureProgress,
    intensity: rawIntensity * rawIntensity * (3 - 2 * rawIntensity),
  };
}

function drawOxygenTunnelVision() {
  const tunnel = activeRoomOxygenTunnel();
  if (!tunnel) return;
  const p = worldToScreenPoint(state.player);
  const maxRadius = Math.max(mainCanvas.width, mainCanvas.height) * 0.82;
  const minRadius = cameraWorldScale * 2.6;
  const radius = maxRadius - (maxRadius - minRadius) * tunnel.intensity;
  const alpha = 0.16 + tunnel.intensity * 0.7 + (tunnel.oxygen <= 0 ? 0.06 : 0);
  const feather = Math.max(cameraWorldScale * 0.65, radius * 0.28);

  mainContext.save();
  mainContext.setTransform(1, 0, 0, 1, 0, 0);
  const vignette = mainContext.createRadialGradient(p.x, p.y, Math.max(6, radius - feather), p.x, p.y, radius);
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(0.62, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, `rgba(0, 0, 0, ${clamp(alpha, 0, 0.92)})`);
  mainContext.fillStyle = vignette;
  mainContext.fillRect(0, 0, mainCanvas.width, mainCanvas.height);
  if (tunnel.oxygen < ROOM_OXYGEN_FAST_DAMAGE_THRESHOLD) {
    mainContext.fillStyle = `rgba(120, 12, 8, ${0.035 + tunnel.intensity * 0.06})`;
    mainContext.fillRect(0, 0, mainCanvas.width, mainCanvas.height);
  }
  mainContext.restore();
}

function drawCrewDamageFlash() {
  if (!state.crewHitFlash || state.crewHitFlash <= 0) return;
  const alpha = clamp(state.crewHitFlash * 1.25, 0, 0.48);
  mainContext.save();
  mainContext.setTransform(1, 0, 0, 1, 0, 0);
  mainContext.fillStyle = `rgba(255, 24, 18, ${alpha})`;
  mainContext.fillRect(0, 0, mainCanvas.width, mainCanvas.height);
  const edge = Math.max(16, Math.min(mainCanvas.width, mainCanvas.height) * 0.055);
  const edgeAlpha = clamp(alpha * 1.45, 0, 0.62);
  mainContext.fillStyle = `rgba(255, 38, 28, ${edgeAlpha})`;
  mainContext.fillRect(0, 0, mainCanvas.width, edge);
  mainContext.fillRect(0, mainCanvas.height - edge, mainCanvas.width, edge);
  mainContext.fillRect(0, 0, edge, mainCanvas.height);
  mainContext.fillRect(mainCanvas.width - edge, 0, edge, mainCanvas.height);
  mainContext.restore();
}

function gameRender() {
  mainContext.imageSmoothingEnabled = false;
  drawRect(vec2(12, 7.5), vec2(40, 25), new Color(0.02, 0.03, 0.055));
  drawStarfield();
  drawShip();
  if (state.shieldHitFlash > 0) {
    const alpha = clamp(state.shieldHitFlash * 1.8, 0, 0.75);
    drawRect(vec2(12, 7.5), vec2(25, 16), new Color(0.25, 0.78, 1, alpha * 0.12));
    drawLine(vec2(0, 0), vec2(GRID_W, 0), 0.18, new Color(0.34, 0.9, 1, alpha));
    drawLine(vec2(GRID_W, 0), vec2(GRID_W, GRID_H), 0.18, new Color(0.34, 0.9, 1, alpha));
    drawLine(vec2(GRID_W, GRID_H), vec2(0, GRID_H), 0.18, new Color(0.34, 0.9, 1, alpha));
    drawLine(vec2(0, GRID_H), vec2(0, 0), 0.18, new Color(0.34, 0.9, 1, alpha));
  }
  if (state.hullHitFlash > 0) {
    const alpha = clamp(state.hullHitFlash * 1.7, 0, 0.7);
    drawRect(vec2(12, 7.5), vec2(25, 16), new Color(1, 0.16, 0.08, alpha * 0.16));
  }
  if (state.weaponFlash > 0) {
    const alpha = clamp(state.weaponFlash * 2.5, 0, 0.9);
    const weaponSystem = systems.find((system) => system.key === "weapons");
    const from = weaponSystem ? renderCellCenter(weaponSystem.x, weaponSystem.y) : renderCellCenter(7, 5);
    const to = vec2(ENEMY_VIEW_X, ENEMY_VIEW_Y);
    drawLine(from, to, 0.055, new Color(0.55, 0.92, 1, alpha));
    drawLine(from.add(vec2(0.1, -0.06)), to.add(vec2(-0.08, 0.04)), 0.025, new Color(1, 0.78, 0.42, alpha));
  }
  drawCrew();
  drawFloaters();
  drawEnemyView();

  if (state.task) {
    const ratio = 1 - state.task.timer / state.task.duration;
    const p = renderPos(state.player).add(vec2(0, 0.95));
    drawAtlasFrame("actionProgress", actionProgressFrame(ratio), p.add(vec2(0, -0.04)), vec2(1.04, 1.04), new Color(1, 1, 1, 0.92));
    drawText(state.task.label, p.add(vec2(0, 0.25)), 0.25, new Color(0.95, 0.98, 1));
    drawRect(p, vec2(1.2, 0.12), new Color(0.04, 0.05, 0.08, 0.8));
    drawRect(p.add(vec2(-0.6 + 0.6 * ratio, 0)), vec2(1.2 * ratio, 0.12), new Color(0.41, 0.91, 0.77));
  }

}

function gameRenderPost() {
  drawOxygenTunnelVision();
  drawCrewDamageFlash();
  if (state.rewardTimer > 0 && state.rewardText) {
    drawTextScreen(state.rewardText, vec2(mainCanvas.width / 2, 86), 34, new Color(0.92, 1, 0.74), 2, new Color(0, 0, 0, 0.75));
  }
}

engineInit(gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost, ASSET_SOURCES, document.querySelector("#app"));
