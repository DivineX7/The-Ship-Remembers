// With Vite running and Playwright installed: node tools/ship_drill_qa.cjs
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function run() {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const engineer = process.argv.includes("--engineer");
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const state = () => page.evaluate(() => window.__routineDriftDebug.getState());
    const button = cmd => page.locator(`[data-command="${cmd}"]:visible`).last();
    const click = cmd => button(cmd).click({ timeout: 5000 });
    const step = async id => {
      await page.waitForFunction(id => window.__routineDriftDebug.getState().shipDrill === id, id, { timeout: 10000 });
      console.log("OK", id ?? "live run");
    };
    const move = async (x, y) => {
      assert.ok(await page.evaluate(([x, y]) => window.__routineDriftDebug.moveTo(x, y), [x, y]), `route to ${x},${y}`);
      await page.waitForFunction(() => !window.__routineDriftDebug.getState().pathLength);
    };
    const use = async (x, y) => {
      await move(x, y);
      await page.keyboard.press("e");
    };
    const start = async () => {
      await page.goto(process.env.GAME_URL || "http://127.0.0.1:5173/");
      await click("story-start");
      await click("story-skip");
      await click(engineer ? "crew:0" : "crew:1");
      await click("start");
      await step("fire");
    };
    await start();
    await page.keyboard.press("Escape");
    await click("debug");
    await click("show-legacy-tutorial");
    for (let i = 0; i < 12; i++) {
      const manual = await state();
      assert.equal(manual.shipDrill, "fire");
      assert.equal(manual.tutorialSlide, i);
      await click("tutorial-next");
    }
    assert.ok((await state()).paused);
    await click("resume");
    await use(13, 2);
    await step("pack");
    await page.keyboard.press("Tab");
    await step("power");
    await page.keyboard.press("Tab");
    await use(11, 2);
    await click("power:medbay:up");
    await step("oxygen");
    assert.equal((await state()).systemHp.life_support, 0);
    await use(17, 4);
    await step("heal");
    await use(15, 5);
    await step("reactor");
    await use(16, 10);
    await step("shields");
    await use(18, 9);
    await step("engines");
    await use(11, 12);
    await step("metal");
    await use(6, 11);
    await page.locator(".storage-crate-popup").waitFor();
    await click("processor-queue:1");
    await step("kit");
    await click("craft-kit-queue:1");
    await step("unload");
    await click("processor-unload");
    await step("research");
    await use(8, 12);
    await page.locator(".storage-crate-popup").waitFor();
    const dataInStorage = ({ inventorySlots }) => inventorySlots.storageCrates[0].slots
      .filter(slot => slot.item === "research_data").reduce((total, slot) => total + slot.amount, 0);
    const beforeResearch = await state();
    assert.equal(dataInStorage(beforeResearch), 5);
    assert.ok(!beforeResearch.inventorySlots.character.some(slot => slot.item === "research_data"));
    await click("research:emergencySealantFoam");
    await step("breach");
    assert.equal(dataInStorage(await state()), 0);
    const breach = (await state()).breach;
    assert.ok(breach.drill);
    await move(breach.x, breach.y);
    for (let i = 0; i < 3; i++) {
      const gain = await page.evaluate(() => {
        const api = window.__routineDriftDebug;
        const before = api.getState().breach.alignment;
        api.setBreachAlignTiming({ cursor: 0.5, target: 0.5 });
        api.command("use");
        return (api.getState().breach?.alignment ?? 100) - before;
      });
      assert.ok(gain > 0, "alignment input scored");
      await page.waitForFunction(() => window.__routineDriftDebug.getState().breachInputCooldown === 0);
    }
    if (!engineer) await click("breach-patch-kit");
    await step("jump");
    assert.ok((await state()).power.autoFire);
    await use(7, 5);
    assert.equal((await state()).shipDrill, "jump");
    await page.locator(".log").getByText("No enemy target.").waitFor();
    await use(11, 2);
    await click("galaxy");
    await click("galaxy-node:d1_wreck");
    assert.equal((await state()).galaxy.current, "start");
    await click("galaxy-confirm-jump");
    await step(null);
    const launched = await state();
    assert.equal(launched.galaxy.current, "d1_wreck");
    assert.equal(launched.inventory.researchData, 0);
    assert.equal(launched.installedUpgrades.length, 0);
    assert.equal(launched.power.reactorBoostTimer, 0);
    assert.equal(launched.power.medbay, 0);
    assert.equal(launched.systemHp.life_support, 100);
    assert.equal(launched.inventorySlots.character.find(slot => slot.item === "scrap").amount, engineer ? 6 : 5);
    assert.equal(launched.breach, null);
    await click("galaxy-event-choice:wreck-codes");
    await page.keyboard.press("Escape");
    await click("show-tutorial");
    const dialog = page.getByRole("alertdialog", { name: "Restart for Training?" });
    await dialog.getByText("Your current run and all its progress will be lost.", { exact: false }).waitFor();
    assert.ok(await button("tutorial-restart-cancel").evaluate(el => el === document.activeElement));
    const paused = await state();
    assert.ok(paused.inventory.researchData > 0);
    await click("tutorial-restart-cancel");
    await dialog.waitFor({ state: "hidden" });
    assert.deepEqual((await state()).galaxy, paused.galaxy);
    assert.deepEqual((await state()).inventorySlots, paused.inventorySlots);
    assert.ok((await state()).paused);

    await page.setViewportSize({ width: 390, height: 640 });
    await click("show-tutorial");
    const bounds = await dialog.boundingBox();
    assert.ok(bounds && bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= 390 && bounds.y + bounds.height <= 640);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal((await state()).galaxy.current, "d1_wreck");
    assert.ok((await state()).paused);

    await page.setViewportSize({ width: 1440, height: 900 });
    await click("show-tutorial");
    await click("tutorial-restart-confirm");
    await step("fire");
    const replay = await state();
    assert.equal(replay.galaxy.current, "start");
    assert.equal(replay.enemy, null);
    assert.equal(replay.galaxyEvent, null);
    assert.equal(replay.inventorySlots.character.find(slot => slot.item === "scrap").amount, engineer ? 6 : 5);
    assert.ok(!replay.paused);
    await click("skip-ship-drill");
    await step(null);
    const skipped = await state();
    assert.equal(skipped.galaxy.current, "start");
    assert.equal(skipped.inventory.researchData, 0);
    await use(13, 2);
    assert.notEqual((await state()).task?.type, "fire");
    const combat = await page.evaluate(() => {
      const api = window.__routineDriftDebug;
      const before = api.startCombat("pirate_scout").hull;
      api.setWeaponCharge(100);
      return { before, after: api.tickCombat(1.1).enemy?.hull };
    });
    assert.ok(combat.after < combat.before, "auto fire still damages enemies");
    assert.deepEqual(errors, []);
    console.log("PASS: legacy manual, full course, confirmed departure, cancel/replay, skip and runtime errors");
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
