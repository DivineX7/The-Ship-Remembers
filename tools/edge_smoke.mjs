import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9323;
const BASE = "http://127.0.0.1:5173";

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

async function waitForExpression(cdp, expression, attempts = 50) {
  for (let i = 0; i < attempts; i += 1) {
    const result = await cdp.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
    });
    if (result.result?.value) return true;
    await sleep(150);
  }
  return false;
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

const profile = await mkdtemp(join(tmpdir(), "littlejs-edge-"));
const edge = spawn(EDGE, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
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

    await cdp.send("Page.navigate", { url: `${BASE}/?smoke=1` });
    await waitForExpression(cdp, `Boolean(document.querySelector('[data-command="start"]'))`);
    const startMenu = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const startButton = document.querySelector('[data-command="start"]');
        const hudText = document.querySelector('#hud')?.textContent || '';
        return {
          hasTitle: hudText.includes('The Ship Remembers'),
          startLabel: startButton?.textContent?.trim() || '',
          noStartRun: !hudText.includes('Start Run'),
        };
      })()`,
      returnByValue: true,
    });

    await cdp.send("Page.navigate", { url: `${BASE}/?scenario=normal&smoke=1` });
    await sleep(1100);
    const interactionBefore = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const moveSet = api.moveTo(11, 7);
        const bulkheadSet = api.toggleBulkhead('weapons_corridor');
        return { moveSet, bulkheadSet, state: api.getState() };
      })()`,
      returnByValue: true,
    });
    await sleep(500);
    const interactionAfter = await cdp.send("Runtime.evaluate", {
      expression: `window.__routineDriftDebug.getState()`,
      returnByValue: true,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab', code: 'Tab' }));`,
    });
    await sleep(300);
    const crafting = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        api.grantResources({ metal: 4, patchKits: 1 });
        const kit = api.craftPatchKit();
        const parts = api.craftParts();
        const patch = api.usePatchKit();
        return { kit, parts, patch, state: api.getState() };
      })()`,
      returnByValue: true,
    });
    const inventory = await cdp.send("Runtime.evaluate", {
      expression: `Boolean(document.querySelector('.inventory-popup'))`,
      returnByValue: true,
    });
    const inventorySlots = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        api.grantResources({ scrap: 2, metal: 2 });
        const before = api.getState();
        const toStorage = api.transferToStorage('scrap');
        const fromStorage = api.pullFromStorage('scrap');
        let transferToProcessor = false;
        let doubleBack = false;
        let doubleToCrafting = false;
        let dragScrapTracked = false;
        let craftingMetalTracked = false;
        let storageOpened = false;
        let storagePopupVisible = false;
        let storageSlotsRendered = 0;
        let transferToOpenCrate = false;
        let doubleFromStorage = false;
        let storagePopupRemembered = false;
        const scrapIndex = api.getState().inventorySlots.character.findIndex((slot) => slot.item === 'scrap');
        if (scrapIndex >= 0) {
          transferToProcessor = api.transferStack('char', scrapIndex, 'processorIn', 0);
          dragScrapTracked = api.getState().inventorySlots.deviceSlots.scrapProcessorInput.some((slot) => slot.item === 'scrap' && slot.amount > 0);
          doubleBack = api.doubleClickSlot('processorIn', 0);
        }
        const metalIndex = api.getState().inventorySlots.character.findIndex((slot) => slot.item === 'metal');
        if (metalIndex >= 0) {
          doubleToCrafting = api.doubleClickSlot('char', metalIndex);
          craftingMetalTracked = api.getState().inventorySlots.deviceSlots.craftingInput.some((slot) => slot.item === 'metal' && slot.amount > 0);
        }
        const popupPositioned = api.setPopupPosition('inventory', 123, 84);
        const popupRect = document.querySelector('.inventory-popup')?.getBoundingClientRect();
        const popupRemembered = popupRect ? Math.abs(popupRect.left - 123) < 3 && Math.abs(popupRect.top - 84) < 3 : false;
        storageOpened = api.openStorageCrate(0);
        transferToOpenCrate = api.transferToStorage('scrap');
        const storageScrapIndex = api.getState().inventorySlots.storageCrates[0].slots.findIndex((slot) => slot.item === 'scrap');
        if (storageScrapIndex >= 0) doubleFromStorage = api.doubleClickSlot('crate0', storageScrapIndex);
        api.setPopupPosition('storage_crate', 144, 96);
        const storagePopupRect = document.querySelector('.storage-crate-popup')?.getBoundingClientRect();
        storagePopupVisible = Boolean(storagePopupRect);
        storageSlotsRendered = document.querySelectorAll('.storage-crate-popup .inventory-slot').length;
        storagePopupRemembered = storagePopupRect ? Math.abs(storagePopupRect.left - 144) < 3 && Math.abs(storagePopupRect.top - 96) < 3 : false;
        const after = api.getState();
        return {
          characterSlots: after.inventorySlots.character.length,
          crateCount: after.inventorySlots.storageCrates.length,
          crateSlots: after.inventorySlots.storageCrates.map((crate) => crate.slots.length),
          renderedSlots: document.querySelectorAll('.inventory-slot').length,
          toStorage,
          fromStorage,
          transferToProcessor,
          doubleBack,
          doubleToCrafting,
          dragScrapTracked,
          craftingMetalTracked,
          popupPositioned,
          popupRemembered,
          storageOpened,
          storagePopupVisible,
          storageSlotsRendered,
          transferToOpenCrate,
          doubleFromStorage,
          storagePopupRemembered,
          storageState: after.storageOpen && after.activeStorageCrate === 0,
          scrapStillTracked: after.scrap >= before.scrap,
        };
      })()`,
      returnByValue: true,
    });
    const processor = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        api.grantResources({ scrap: 2 });
        const loaded = api.loadProcessor();
        const started = api.startProcessor();
        const tick = api.tickProcessor(6.2);
        const state = api.getState();
        return {
          loaded,
          started,
          activeAfterTick: tick.active,
          processed: tick.processed,
          outputMetal: state.inventorySlots.deviceSlots.scrapProcessorOutput.reduce((sum, slot) => sum + (slot.item === 'metal' ? slot.amount : 0), 0),
          inputScrap: state.inventorySlots.deviceSlots.scrapProcessorInput.reduce((sum, slot) => sum + (slot.item === 'scrap' ? slot.amount : 0), 0),
          panelVisible: Boolean(document.querySelector('.processor-device')),
        };
      })()`,
      returnByValue: true,
    });
    const research = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        api.grantResources({ metal: 3 });
        const metalIndex = api.getState().inventorySlots.character.findIndex((slot) => slot.item === 'metal');
        const loaded = metalIndex >= 0 ? api.transferStack('char', metalIndex, 'craftingIn', 0) : false;
        const beforeFactor = api.fireMitigationFactor();
        const started = api.startFireResearch();
        const half = api.tickResearch(1.5);
        const result = api.tickResearch(1.6);
        const afterFactor = api.fireMitigationFactor();
        const state = api.getState();
        return {
          loaded,
          started,
          duration: state.research.fireInsulation.duration,
          halfActive: half.fireInsulation.active,
          halfUnlocked: half.fireInsulation.unlocked,
          unlocked: result.fireInsulation.unlocked,
          active: result.fireInsulation.active,
          progress: result.fireInsulation.progress,
          beforeFactor,
          afterFactor,
          panelVisible: Boolean(document.querySelector('.crafting-device')),
          metalAfter: state.metal,
        };
      })()`,
      returnByValue: true,
    });
    const power = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const panelHiddenDefault = !document.querySelector('.power-panel');
        const noQuickPower = !document.querySelector('.quick-actions [data-command="power"]');
        const openedFromPilot = api.openPilotPower();
        api.setPopupPosition('power', 150, 92);
        const panelVisible = Boolean(document.querySelector('.power-panel'));
        const rowCount = document.querySelectorAll('.power-panel .power-row').length;
        const autoFireOn = (document.querySelector('.power-panel [data-command="auto-fire"]')?.textContent || '').includes('On');
        const autoOffBefore = api.getState().power.autoFire;
        api.command('auto-fire');
        const autoOff = api.getState().power.autoFire === false;
        api.command('auto-fire');
        const autoOn = api.getState().power.autoFire === true && autoOffBefore;
        for (const key of ['lifeSupport', 'shields', 'engines', 'weapons', 'medbay']) {
          for (let i = 0; i < 6; i += 1) api.adjustPower(key, -1);
        }
        let shieldRaises = 0;
        const output = api.getState().power.reactorOutput;
        for (let i = 0; i < output; i += 1) if (api.adjustPower('shields', 1)) shieldRaises += 1;
        const fullShield = api.getState().power.shields === output;
        for (let i = 0; i < 6; i += 1) api.adjustPower('shields', -1);
        const engineRaised = api.adjustPower('engines', 1);
        const evasive = api.evasiveManeuver();
        const taskStarted = api.getState().task?.type === 'evasive';
        api.tickTask(1.6);
        const afterTask = api.getState();
        api.command('power-close');
        const afterClose = api.getState();
        return {
          panelHiddenDefault,
          noQuickPower,
          openedFromPilot,
          panelVisible,
          rowCount,
          autoFireOn,
          autoOff,
          autoOn,
          shieldRaises,
          fullShield,
          engineRaised,
          evasive,
          taskStarted,
          evasiveActive: afterTask.power.evasiveTimer > 0,
          closed: afterClose.powerOpen === false,
          evasiveEndedOnClose: afterClose.power.evasiveTimer === 0,
          used: afterTask.power.used,
          output,
        };
      })()`,
      returnByValue: true,
    });
    const reactorBoost = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        api.clearReactorBoost();
        const engineer = api.completeReactorBoost(0);
        const expired = api.tickPower(121);
        api.clearReactorBoost();
        const pilot = api.completeReactorBoost(1);
        api.clearReactorBoost();
        const pilotFirst = api.completeReactorBoost(1);
        const engineerOverride = api.completeReactorBoost(0);
        api.clearReactorBoost();
        return {
          engineerDelta: engineer.after - engineer.before,
          engineerBonus: engineer.bonus,
          engineerTimer: engineer.timer,
          expiredBonus: expired.bonus,
          expiredTimer: expired.timer,
          pilotDelta: pilot.after - pilot.before,
          pilotBonus: pilot.bonus,
          pilotTimer: pilot.timer,
          overrideFromPilot: pilotFirst.bonus,
          overrideToEngineer: engineerOverride.bonus,
        };
      })()`,
      returnByValue: true,
    });
    const combatParity = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        api.clearBreach();
        for (const key of ['lifeSupport', 'shields', 'engines', 'weapons', 'medbay']) {
          for (let i = 0; i < 8; i += 1) api.adjustPower(key, -1);
        }
        api.adjustPower('weapons', 1);
        api.startCombat(false);
        api.setWeaponCharge(100);
        const enemyBefore = api.getState().enemy.hull;
        api.tickCombat(1.9);
        const enemyBeforeDelay = api.getState().enemy.hull;
        api.tickCombat(0.2);
        const enemyAfterDelay = api.getState().enemy?.hull ?? 0;
        api.clearBreach();
        api.startCombat(false);
        for (let i = 0; i < 8; i += 1) api.enemyAttack(false);
        const standardBreach = Boolean(api.getState().breach);
        api.clearBreach();
        api.startCombat(true);
        const queued = api.queueHeavyWarning('shields');
        const noImmediate = !api.getState().breach && api.getState().heavyBreachWarning.timer > 0;
        api.tickCombat(1.22);
        const resolvedOne = Boolean(api.getState().breach);
        const blockedSecondQueue = api.queueHeavyWarning('weapons') === false;
        api.clearBreach();
        api.startCombat(true);
        const firstHeavyBreach = api.createHeavyBreach('shields');
        const secondHeavyBreach = api.createHeavyBreach('weapons');
        api.clearBreach();
        api.clearCombat();
        return {
          enemyBefore,
          enemyBeforeDelay,
          enemyAfterDelay,
          standardBreach,
          queued,
          noImmediate,
          resolvedOne,
          blockedSecondQueue,
          firstHeavyBreach,
          secondHeavyBreach,
        };
      })()`,
      returnByValue: true,
    });
    const processorParity = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const slotCount = (slots, item) => slots.reduce((sum, slot) => sum + (slot.item === item ? slot.amount : 0), 0);
        if (!api.getState().scrapProcessor.powered) api.command('processor-power');
        api.setProcessorSlots({ input1: 2, input2: 1 });
        const duration = api.getState().scrapProcessor.duration;
        api.tickProcessor(0.02);
        let state = api.getState();
        const autoStarted = state.scrapProcessor.active && slotCount(state.inventorySlots.deviceSlots.scrapProcessorInput, 'scrap') === 3 && slotCount(state.inventorySlots.deviceSlots.scrapProcessorOutput, 'metal') === 0;
        api.tickProcessor(duration + 0.1);
        state = api.getState();
        const firstCycle = state.scrapProcessor.active && slotCount(state.inventorySlots.deviceSlots.scrapProcessorInput, 'scrap') === 2 && slotCount(state.inventorySlots.deviceSlots.scrapProcessorOutput, 'metal') === 1;
        api.tickProcessor(duration + 0.1);
        state = api.getState();
        const secondCycle = state.scrapProcessor.active && slotCount(state.inventorySlots.deviceSlots.scrapProcessorInput, 'scrap') === 1 && slotCount(state.inventorySlots.deviceSlots.scrapProcessorOutput, 'metal') === 2;
        api.tickProcessor(duration + 0.1);
        state = api.getState();
        const thirdCycle = !state.scrapProcessor.active && state.scrapProcessor.powered && state.scrapProcessor.progress === 0 && slotCount(state.inventorySlots.deviceSlots.scrapProcessorInput, 'scrap') === 0 && slotCount(state.inventorySlots.deviceSlots.scrapProcessorOutput, 'metal') === 3;
        api.setProcessorSlots({ input1: 1, output1: 99 });
        api.tickProcessor(0.02);
        api.tickProcessor(duration + 0.1);
        state = api.getState();
        const output2Used = state.inventorySlots.deviceSlots.scrapProcessorOutput[0].amount === 99 && state.inventorySlots.deviceSlots.scrapProcessorOutput[1].item === 'metal' && state.inventorySlots.deviceSlots.scrapProcessorOutput[1].amount === 1;
        api.command('crew:4');
        api.setProcessorSlots({ input1: 1 });
        api.tickProcessor(0.02);
        api.tickProcessor(duration / 1.5 + 0.1);
        state = api.getState();
        const quartermasterFast = !state.scrapProcessor.active && slotCount(state.inventorySlots.deviceSlots.scrapProcessorOutput, 'metal') === 1;
        const popupHasBonus = (() => {
          api.command('processor');
          api.setPopupPosition('processor', 188, 92);
          const text = document.querySelector('.processor-popup')?.textContent || '';
          api.command('processor');
          return text.includes('Quartermaster');
        })();
        api.command('crew:0');
        return { duration, autoStarted, firstCycle, secondCycle, thirdCycle, output2Used, quartermasterFast, popupHasBonus };
      })()`,
      returnByValue: true,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `window.__routineDriftDebug.clickSystem('scrap_processor')`,
    });
    await sleep(4200);
    const processorPopup = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const state = api.getState();
        const text = document.querySelector('.processor-popup')?.textContent || '';
        api.command('processor');
        return {
          stateOpen: state.processorOpen,
          panelVisible: Boolean(document.querySelector('.processor-popup')),
          hasSlots: document.querySelectorAll('.processor-popup .inventory-slot').length === 4,
          hasGodotPowerText: text.includes('Turn Off') && !text.includes('Power Off'),
        };
      })()`,
      returnByValue: true,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `window.__routineDriftDebug.clickSystem('crafting_table')`,
    });
    await sleep(1800);
    const craftingPopup = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const state = api.getState();
        const text = document.querySelector('.crafting-popup')?.textContent || '';
        api.command('crafting');
        return {
          stateOpen: state.craftingOpen,
          panelVisible: Boolean(document.querySelector('.crafting-popup')),
          hasSlots: document.querySelectorAll('.crafting-popup .inventory-slot').length === 2,
          showsRecipe: text.includes('Fire-retardant insulation') || text.includes('Fire Insulation'),
        };
      })()`,
      returnByValue: true,
    });
    const crewDepth = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const before = api.getState();
        const injured = api.injureCrew(0, 14);
        const mid = api.getState();
        const healed = api.healCrew(8);
        const after = api.getState();
        return {
          count: after.crewStatus.length,
          personalSlots: after.crewStatus.every((crew) => crew.inventory.length === 12),
          injured,
          healed,
          hpDropped: mid.crewStatus[0].hp < before.crewStatus[0].hp,
          hpRecovered: after.crewStatus[0].hp > mid.crewStatus[0].hp,
          vitalsVisible: Boolean(document.querySelector('.crew-vitals')),
        };
      })()`,
      returnByValue: true,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `window.__routineDriftDebug.spawnBreach(); document.querySelector('[data-command="map"]')?.click();`,
    });
    await sleep(260);
    const panels = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const breachPanel = Boolean(document.querySelector('.breach-panel'));
        const mapPanel = Boolean(document.querySelector('.map-panel'));
        document.querySelector('[data-command="isolate-breach"]')?.click();
        const after = api.getState();
        return {
          breachPanel,
          mapPanel,
          breachExists: Boolean(after.breach),
          isolated: Object.values(after.bulkheadClosed).some(Boolean),
        };
      })()`,
      returnByValue: true,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        window.__tooltipRestoreGalaxyOpen = api.getState().galaxyOpen;
        if (!api.getState().inventoryOpen) api.command('inventory');
        if (!document.querySelector('.processor-popup')) api.command('processor');
        if (!document.querySelector('.crafting-popup')) api.command('crafting');
        if (!document.querySelector('.galaxy-panel')) api.command('galaxy');
        if (!api.getState().powerOpen) api.openPilotPower();
        if (!api.getState().breach) api.spawnBreach();
        if (!api.getState().mapView) api.command('map');
      })()`,
      returnByValue: true,
    });
    await sleep(360);
    const tooltipParity = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const commands = [...document.querySelectorAll('[data-command]')];
        const missingCommands = commands
          .filter((element) => !element.getAttribute('title') || !element.getAttribute('aria-label'))
          .map((element) => element.getAttribute('data-command'));
        const slots = [...document.querySelectorAll('.inventory-slot')];
        const meters = [...document.querySelectorAll('.meter')];
        const bulkheads = [...document.querySelectorAll('.bulkhead-button')];
        const galaxyNodes = [...document.querySelectorAll('.galaxy-node')];
        return {
          commandCount: commands.length,
          missingCommands,
          slotCount: slots.length,
          allSlotTooltips: slots.length >= 40 && slots.every((element) => element.getAttribute('title') && element.getAttribute('aria-label')),
          researchTooltip: (document.querySelector('[data-command="research-fire"]')?.getAttribute('title') || '').includes('Research time'),
          processorTooltip: (document.querySelector('[data-command="processor-power"]')?.getAttribute('title') || '').includes('Power Toggle'),
          breachDiagnosticTooltip: (document.querySelector('.diagnostic-grid')?.getAttribute('title') || '').includes('Hull Breach'),
          meterTooltips: meters.length === 4 && meters.every((element) => element.getAttribute('title')),
          bulkheadTooltips: bulkheads.length >= 4 && bulkheads.every((element) => element.getAttribute('title') && element.getAttribute('aria-label')),
          galaxyTooltips: galaxyNodes.length >= 1 && galaxyNodes.every((element) => element.getAttribute('title') && element.getAttribute('aria-label')),
        };
      })()`,
      returnByValue: true,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        if (!window.__tooltipRestoreGalaxyOpen && api.getState().galaxyOpen) api.command('galaxy');
      })()`,
      returnByValue: true,
    });
    const breachMini = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        if (!api.getState().breach) api.spawnBreach();
        const start = api.getState().breach;
        const rigVisible = Boolean(document.querySelector('.breach-rig-preview .breach-state-sprite'));
        let guard = 0;
        while (api.getState().breach?.alignment < 100 && guard < 8) {
          api.breachStep('align');
          guard += 1;
        }
        let clamps = 0;
        while (api.getState().breach?.clamps < 4 && clamps < 5) {
          api.breachStep('clamp');
          clamps += 1;
        }
        let welds = 0;
        while (api.getState().breach && welds < 5) {
          api.breachStep('weld');
          welds += 1;
        }
        const after = api.getState();
        return {
          startSeverity: start?.severity,
          alignSteps: guard,
          clampSteps: clamps,
          weldSteps: welds,
          sealed: !after.breach,
          rigVisible,
          panelWasVisible: Boolean(document.querySelector('.breach-panel')),
        };
      })()`,
      returnByValue: true,
    });
    const breachParity = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const crack = api.breachMetrics('crack');
        const hole = api.breachMetrics('hole');
        const rupture = api.breachMetrics('rupture');
        api.clearBreach();
        api.command('crew:1');
        api.spawnBreach('Medbay', 'rupture');
        const spawned = api.getState().breach;
        const leakBefore = api.activeBreachLeak();
        let alignSteps = 0;
        while (api.getState().breach?.alignment < 100 && alignSteps < 10) {
          api.breachStep('align');
          alignSteps += 1;
        }
        const leakAfterPatch = api.activeBreachLeak();
        let clampSteps = 0;
        while (api.getState().breach?.clamps < 4 && clampSteps < 6) {
          api.breachStep('clamp');
          clampSteps += 1;
        }
        let pilotWelds = 0;
        while (api.getState().breach && !api.getState().breach.needsEngineer && pilotWelds < 8) {
          api.breachStep('weld');
          pilotWelds += 1;
        }
        const needsEngineer = Boolean(api.getState().breach?.needsEngineer || api.getState().breach?.needs_engineer);
        api.command('crew:0');
        const finalWeld = api.breachStep('weld');
        const sealedByEngineer = !api.getState().breach;
        return {
          severityValid: ['crack', 'hole', 'rupture'].includes(spawned?.severity),
          leakOrdered: crack.leak < hole.leak && hole.leak < rupture.leak,
          difficultyOrdered: crack.align > rupture.align && crack.weld > rupture.weld,
          leakReduced: leakAfterPatch < leakBefore,
          clampSteps,
          needsEngineer,
          finalWeld,
          sealedByEngineer,
        };
      })()`,
      returnByValue: true,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `window.__routineDriftDebug.command('galaxy')`,
    });
    await sleep(220);
    const galaxy = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const panelVisible = Boolean(document.querySelector('.galaxy-panel'));
        const before = api.getState();
        const firstNode = before.galaxy.nodes.find((node) => node.status === 'available');
        const selected = firstNode ? api.selectGalaxyNode(firstNode.id) : false;
        const state = api.getState();
        return {
          panelVisible,
          stateOpen: before.galaxyOpen,
          hadAvailableNode: Boolean(firstNode),
          selected,
          depth: state.galaxy.depth,
          lastChoice: state.galaxy.lastChoice,
        };
      })()`,
      returnByValue: true,
    });
    const audio = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const initial = api.audioState();
        const requiredSfx = [
          'inventoryOpen', 'inventoryClose', 'inventoryInvalid', 'inventorySlot',
          'itemPickup', 'itemTransfer', 'shipStorage', 'craftingOpen',
          'galaxyHover', 'galaxyJumpStart', 'galaxyJumpArrive',
          'bossReveal', 'warningIncomingEnemy', 'storyPopup', 'crewSelected',
          'taskStarted', 'taskCancelled'
        ];
        api.command('sfx-vol:up');
        api.command('music-vol:up');
        const raised = api.audioState();
        api.command('music-mute');
        api.command('sfx-mute');
        const muted = api.audioState();
        api.command('music-mute');
        api.command('sfx-mute');
        if (!api.getState().breach) api.spawnBreach();
        api.grantResources({ scrap: 1 });
        api.loadProcessor();
        api.startProcessor();
        const state = api.audioState();
        return {
          hasState: typeof api.audioState === 'function',
          hasTestSound: typeof api.testSound === 'function',
          soundEnabled: state.soundEnabled,
          contextState: state.contextState,
          profile: state.profile,
          hasAssetAudio: state.hasAssetAudio,
          currentMusicKey: state.currentMusicKey,
          initialSfxVolume: initial.sfxVolume,
          initialMusicVolume: initial.musicVolume,
          raisedSfxVolume: raised.sfxVolume,
          raisedMusicVolume: raised.musicVolume,
          mutedSfxVolume: muted.sfxVolume,
          mutedMusicVolume: muted.musicVolume,
          sfxVolume: state.sfxVolume,
          musicVolume: state.musicVolume,
          sfxLastNonzeroVolume: state.sfxLastNonzeroVolume,
          musicLastNonzeroVolume: state.musicLastNonzeroVolume,
          godotSfxRegistered: requiredSfx.every((key) => state.sfxCatalog?.includes(key)),
          alarmActive: state.alarmActive,
          processorLoopActive: state.processorLoopActive,
        };
      })()`,
      returnByValue: true,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `window.__routineDriftDebug.command('pause')`,
    });
    await sleep(220);
    const pauseParity = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const buttons = [...document.querySelectorAll('.pause-menu [data-command]')].map((button) => button.textContent.trim());
        return {
          visible: Boolean(document.querySelector('.pause-menu')),
          hasSmall: buttons.includes('Small enemy'),
          hasHeavy: buttons.includes('Heavy enemy'),
          hasBreach: buttons.includes('Test hull breach'),
          hasModeMenu: buttons.includes('Mode Menu'),
          noSpawnLabels: !buttons.includes('Spawn Raider') && !buttons.includes('Spawn Heavy'),
        };
      })()`,
      returnByValue: true,
    });
    const optionsBefore = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const pauseVisible = Boolean(document.querySelector('.pause-menu'));
        document.querySelector('[data-command="options"]')?.click();
        return { pauseVisible };
      })()`,
      returnByValue: true,
    });
    await sleep(220);
    const options = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const text = document.querySelector('.options-menu')?.textContent || '';
        return {
          visible: Boolean(document.querySelector('.options-menu')),
          hasMusic: text.includes('Music'),
          hasSfx: text.includes('SFX'),
          hasMute: text.includes('Mute') || text.includes('Unmute'),
        };
      })()`,
      returnByValue: true,
    });
    const modeMenu = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        api.command('mode-menu');
        const state = api.getState();
        return {
          mode: state.mode,
          uiScreen: state.uiScreen,
          paused: state.paused,
          startVisible: Boolean(document.querySelector('.start-overlay')),
          pauseHidden: !document.querySelector('.pause-menu'),
          multiplayerHidden: !document.querySelector('.multiplayer-row'),
        };
      })()`,
      returnByValue: true,
    });
    const noLiveTuning = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug || {};
        return typeof api.tuning === 'undefined' && !document.querySelector('.tuning-panel');
      })()`,
      returnByValue: true,
    });
    await cdp.send("Page.navigate", { url: `${BASE}/?scenario=combat&smoke=1` });
    await sleep(1100);
    const combatFeedback = await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const api = window.__routineDriftDebug;
        const result = api.forceCombatHit();
        return { ...result, fx: api.getState().fx };
      })()`,
      returnByValue: true,
    });
    await sleep(120);
    const clicked = await cdp.send("Runtime.evaluate", {
      expression: `document.querySelector('[data-command="fire"]')?.click(); Boolean(document.querySelector('[data-command="fire"]'))`,
      returnByValue: true,
    });
    await sleep(300);

    const appState = await cdp.send("Runtime.evaluate", {
      expression: `({
        title: document.title,
        prompt: document.querySelector('.prompt-bar')?.textContent?.trim() || '',
        hudText: document.querySelector('#hud')?.textContent?.trim().slice(0, 240) || ''
      })`,
      returnByValue: true,
    });

    const badEvents = cdp.events.filter((event) => {
      if (event.method === "Runtime.exceptionThrown") return true;
      if (event.method === "Log.entryAdded") {
        const level = event.params?.entry?.level;
        return level === "error" || level === "warning";
      }
      return false;
    });

    const summary = {
      startMenuParity: Boolean(
        startMenu.result?.result?.value?.hasTitle
        && startMenu.result?.result?.value?.startLabel === "Singleplayer"
        && startMenu.result?.result?.value?.noStartRun
      ),
      inventoryOpenedByTab: Boolean(inventory.result?.result?.value),
      inventorySlotsWorked: Boolean(
        inventorySlots.result?.result?.value?.characterSlots === 12
        && inventorySlots.result?.result?.value?.crateCount === 3
        && inventorySlots.result?.result?.value?.crateSlots?.every((count) => count === 24)
        && inventorySlots.result?.result?.value?.renderedSlots >= 40
        && inventorySlots.result?.result?.value?.toStorage
        && inventorySlots.result?.result?.value?.fromStorage
        && inventorySlots.result?.result?.value?.transferToProcessor
        && inventorySlots.result?.result?.value?.doubleBack
        && inventorySlots.result?.result?.value?.doubleToCrafting
        && inventorySlots.result?.result?.value?.dragScrapTracked
        && inventorySlots.result?.result?.value?.craftingMetalTracked
        && inventorySlots.result?.result?.value?.popupPositioned
        && inventorySlots.result?.result?.value?.popupRemembered
        && inventorySlots.result?.result?.value?.storageOpened
        && inventorySlots.result?.result?.value?.storagePopupVisible
        && inventorySlots.result?.result?.value?.storageSlotsRendered === 24
        && inventorySlots.result?.result?.value?.transferToOpenCrate
        && inventorySlots.result?.result?.value?.doubleFromStorage
        && inventorySlots.result?.result?.value?.storagePopupRemembered
        && inventorySlots.result?.result?.value?.storageState
        && inventorySlots.result?.result?.value?.scrapStillTracked
      ),
      processorWorked: Boolean(
        processor.result?.result?.value?.loaded
        && processor.result?.result?.value?.started
        && processor.result?.result?.value?.processed >= 1
        && processor.result?.result?.value?.outputMetal >= 1
        && processor.result?.result?.value?.panelVisible
      ),
      processorParityWorked: Boolean(
        processorParity.result?.result?.value?.duration === 6
        && processorParity.result?.result?.value?.autoStarted
        && processorParity.result?.result?.value?.firstCycle
        && processorParity.result?.result?.value?.secondCycle
        && processorParity.result?.result?.value?.thirdCycle
        && processorParity.result?.result?.value?.output2Used
        && processorParity.result?.result?.value?.quartermasterFast
        && processorParity.result?.result?.value?.popupHasBonus
      ),
      researchWorked: Boolean(
        research.result?.result?.value?.loaded
        && research.result?.result?.value?.started
        && research.result?.result?.value?.duration === 3
        && research.result?.result?.value?.halfActive
        && research.result?.result?.value?.halfUnlocked === false
        && research.result?.result?.value?.unlocked
        && !research.result?.result?.value?.active
        && research.result?.result?.value?.progress >= 1
        && research.result?.result?.value?.beforeFactor === 1
        && research.result?.result?.value?.afterFactor === 0.5
        && research.result?.result?.value?.panelVisible
      ),
      powerWorked: Boolean(
        power.result?.result?.value?.panelHiddenDefault
        && power.result?.result?.value?.noQuickPower
        && power.result?.result?.value?.openedFromPilot
        && power.result?.result?.value?.panelVisible
        && power.result?.result?.value?.rowCount === 5
        && power.result?.result?.value?.autoFireOn
        && power.result?.result?.value?.autoOff
        && power.result?.result?.value?.autoOn
        && power.result?.result?.value?.shieldRaises === power.result?.result?.value?.output
        && power.result?.result?.value?.fullShield
        && power.result?.result?.value?.engineRaised
        && power.result?.result?.value?.evasive
        && power.result?.result?.value?.taskStarted
        && power.result?.result?.value?.evasiveActive
        && power.result?.result?.value?.closed
        && power.result?.result?.value?.evasiveEndedOnClose
      ),
      reactorBoostWorked: Boolean(
        reactorBoost.result?.result?.value?.engineerDelta === 2
        && reactorBoost.result?.result?.value?.engineerBonus === 2
        && Math.abs((reactorBoost.result?.result?.value?.engineerTimer ?? 0) - 120) < 0.01
        && reactorBoost.result?.result?.value?.expiredBonus === 0
        && reactorBoost.result?.result?.value?.expiredTimer === 0
        && reactorBoost.result?.result?.value?.pilotDelta === 1
        && reactorBoost.result?.result?.value?.pilotBonus === 1
        && Math.abs((reactorBoost.result?.result?.value?.pilotTimer ?? 0) - 120) < 0.01
        && reactorBoost.result?.result?.value?.overrideFromPilot === 1
        && reactorBoost.result?.result?.value?.overrideToEngineer === 2
      ),
      combatParityWorked: Boolean(
        combatParity.result?.result?.value?.enemyBeforeDelay === combatParity.result?.result?.value?.enemyBefore
        && combatParity.result?.result?.value?.enemyAfterDelay < combatParity.result?.result?.value?.enemyBefore
        && combatParity.result?.result?.value?.standardBreach === false
        && combatParity.result?.result?.value?.queued
        && combatParity.result?.result?.value?.noImmediate
        && combatParity.result?.result?.value?.resolvedOne
        && combatParity.result?.result?.value?.blockedSecondQueue
        && combatParity.result?.result?.value?.firstHeavyBreach
        && combatParity.result?.result?.value?.secondHeavyBreach === false
      ),
      processorPopupWorked: Boolean(
        processorPopup.result?.result?.value?.stateOpen
        && processorPopup.result?.result?.value?.panelVisible
        && processorPopup.result?.result?.value?.hasSlots
        && processorPopup.result?.result?.value?.hasGodotPowerText
      ),
      craftingPopupWorked: Boolean(
        craftingPopup.result?.result?.value?.stateOpen
        && craftingPopup.result?.result?.value?.panelVisible
        && craftingPopup.result?.result?.value?.hasSlots
        && craftingPopup.result?.result?.value?.showsRecipe
      ),
      crewDepthWorked: Boolean(
        crewDepth.result?.result?.value?.count === 5
        && crewDepth.result?.result?.value?.personalSlots
        && crewDepth.result?.result?.value?.injured
        && crewDepth.result?.result?.value?.healed
        && crewDepth.result?.result?.value?.hpDropped
        && crewDepth.result?.result?.value?.hpRecovered
      ),
      pathSetByClickApi: Boolean(interactionBefore.result?.result?.value?.moveSet),
      bulkheadToggleWorked: Boolean(interactionAfter.result?.result?.value?.bulkheadClosed?.weapons_corridor),
      pathObservedAfterMove: Number(interactionBefore.result?.result?.value?.state?.pathLength ?? 0) > 0,
      craftingWorked: Boolean(crafting.result?.result?.value?.kit && crafting.result?.result?.value?.parts && crafting.result?.result?.value?.patch),
      panelsWorked: Boolean(panels.result?.result?.value?.breachPanel && panels.result?.result?.value?.mapPanel && panels.result?.result?.value?.breachExists && panels.result?.result?.value?.isolated),
      tooltipParityWorked: Boolean(
        tooltipParity.result?.result?.value?.commandCount >= 25
        && tooltipParity.result?.result?.value?.missingCommands?.length === 0
        && tooltipParity.result?.result?.value?.allSlotTooltips
        && tooltipParity.result?.result?.value?.researchTooltip
        && tooltipParity.result?.result?.value?.processorTooltip
        && tooltipParity.result?.result?.value?.breachDiagnosticTooltip
        && tooltipParity.result?.result?.value?.meterTooltips
        && tooltipParity.result?.result?.value?.bulkheadTooltips
        && tooltipParity.result?.result?.value?.galaxyTooltips
      ),
      breachMiniWorked: Boolean(
        ['crack', 'hole', 'rupture'].includes(breachMini.result?.result?.value?.startSeverity)
        && breachMini.result?.result?.value?.alignSteps >= 1
        && breachMini.result?.result?.value?.clampSteps === 4
        && breachMini.result?.result?.value?.weldSteps >= 1
        && breachMini.result?.result?.value?.sealed
        && breachMini.result?.result?.value?.rigVisible
        && breachMini.result?.result?.value?.panelWasVisible
      ),
      breachParityWorked: Boolean(
        breachParity.result?.result?.value?.severityValid
        && breachParity.result?.result?.value?.leakOrdered
        && breachParity.result?.result?.value?.difficultyOrdered
        && breachParity.result?.result?.value?.leakReduced
        && breachParity.result?.result?.value?.clampSteps === 4
        && breachParity.result?.result?.value?.needsEngineer
        && breachParity.result?.result?.value?.finalWeld
        && breachParity.result?.result?.value?.sealedByEngineer
      ),
      galaxyWorked: Boolean((galaxy.result?.result?.value?.panelVisible || galaxy.result?.result?.value?.stateOpen) && galaxy.result?.result?.value?.hadAvailableNode && galaxy.result?.result?.value?.selected && galaxy.result?.result?.value?.depth >= 1 && galaxy.result?.result?.value?.lastChoice),
      audioApiAvailable: Boolean(
        audio.result?.result?.value?.hasState
        && audio.result?.result?.value?.hasTestSound
        && audio.result?.result?.value?.soundEnabled
        && audio.result?.result?.value?.profile === "godot-audio-assets-1"
        && audio.result?.result?.value?.hasAssetAudio
        && audio.result?.result?.value?.initialSfxVolume === 0
        && audio.result?.result?.value?.initialMusicVolume === 0
        && audio.result?.result?.value?.raisedSfxVolume === 0.1
        && audio.result?.result?.value?.raisedMusicVolume === 0.1
        && audio.result?.result?.value?.mutedSfxVolume === 0
        && audio.result?.result?.value?.mutedMusicVolume === 0
        && audio.result?.result?.value?.sfxVolume === audio.result?.result?.value?.sfxLastNonzeroVolume
        && audio.result?.result?.value?.musicVolume === audio.result?.result?.value?.musicLastNonzeroVolume
        && audio.result?.result?.value?.godotSfxRegistered
        && audio.result?.result?.value?.alarmActive
        && audio.result?.result?.value?.processorLoopActive
      ),
      pauseMenuParity: Boolean(
        pauseParity.result?.result?.value?.visible
        && pauseParity.result?.result?.value?.hasSmall
        && pauseParity.result?.result?.value?.hasHeavy
        && pauseParity.result?.result?.value?.hasBreach
        && pauseParity.result?.result?.value?.hasModeMenu
        && pauseParity.result?.result?.value?.noSpawnLabels
      ),
      optionsMenuWorked: Boolean(
        optionsBefore.result?.result?.value?.pauseVisible
        && options.result?.result?.value?.visible
        && options.result?.result?.value?.hasMusic
        && options.result?.result?.value?.hasSfx
        && options.result?.result?.value?.hasMute
      ),
      modeMenuWorked: Boolean(
        modeMenu.result?.result?.value?.mode === "menu"
        && modeMenu.result?.result?.value?.uiScreen === "title"
        && modeMenu.result?.result?.value?.paused === false
        && modeMenu.result?.result?.value?.startVisible
        && modeMenu.result?.result?.value?.pauseHidden
        && modeMenu.result?.result?.value?.multiplayerHidden
      ),
      noLiveTuning: Boolean(noLiveTuning.result?.result?.value),
      combatFeedbackWorked: Boolean(
        combatFeedback.result?.result?.value?.weaponFlash > 0
        && combatFeedback.result?.result?.value?.shieldHitFlash > 0
        && combatFeedback.result?.result?.value?.fx?.particles > 0
        && combatFeedback.result?.result?.value?.fx?.impactRings > 0
        && combatFeedback.result?.result?.value?.fx?.shakeTimer > 0
      ),
      fireButtonClicked: Boolean(clicked.result?.result?.value),
      tooltipDetails: tooltipParity.result?.result?.value,
      appState: appState.result?.result?.value,
      runtimeIssues: badEvents.map((event) => event.params),
    };

    console.log(JSON.stringify(summary, null, 2));

    if (badEvents.length || !summary.startMenuParity || !summary.inventoryOpenedByTab || !summary.inventorySlotsWorked || !summary.processorWorked || !summary.processorParityWorked || !summary.researchWorked || !summary.powerWorked || !summary.reactorBoostWorked || !summary.combatParityWorked || !summary.processorPopupWorked || !summary.craftingPopupWorked || !summary.crewDepthWorked || !summary.pathSetByClickApi || !summary.bulkheadToggleWorked || !summary.pathObservedAfterMove || !summary.craftingWorked || !summary.panelsWorked || !summary.tooltipParityWorked || !summary.breachMiniWorked || !summary.breachParityWorked || !summary.galaxyWorked || !summary.audioApiAvailable || !summary.pauseMenuParity || !summary.optionsMenuWorked || !summary.modeMenuWorked || !summary.noLiveTuning || !summary.combatFeedbackWorked || !summary.fireButtonClicked) process.exitCode = 1;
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
      if (error.code !== "EBUSY" && error.code !== "EPERM") throw error;
      if (attempt === 5) break;
      await sleep(250);
    }
  }
}
