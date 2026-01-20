import { test, expect } from "@playwright/test";

const HUB_URL = process.env.HUB_URL!;
const GAME_URL = process.env.GAME_URL!;

test("runtime spy + driver must work", async ({ page }) => {
  expect(HUB_URL, "Missing HUB_URL").toBeTruthy();
  expect(GAME_URL, "Missing GAME_URL").toBeTruthy();

  await page.goto(HUB_URL);

  // load game url
  await page.evaluate((url) => {
    (window as any).__hubTest.setOriginAny();
    (window as any).__hubTest.clearLogs();
    (window as any).__hubTest.setGameUrl(url);
    (window as any).__hubTest.sendInit();
  }, GAME_URL);

  // ✅ lấy Frame thật từ iframe
  const iframeEl = await page.waitForSelector("#gameFrame", { timeout: 15_000 });
  const frame = await iframeEl.contentFrame();
  if (!frame) throw new Error("Cannot get contentFrame() from #gameFrame");

  // ✅ Spy + driver phải tồn tại (bật bằng ?e2e=1 trong game)
  await frame.waitForFunction(() => (window as any).__irukaSpy, null, { timeout: 15_000 });
  await frame.waitForFunction(() => (window as any).__irukaTest, null, { timeout: 15_000 });

  // reset spy
  await frame.evaluate(() => (window as any).__irukaSpy.reset());

  // drive chuẩn hoá (scale được cho nhiều game)
  await frame.evaluate(() => {
    const drv = (window as any).__irukaTest;
    drv.makeWrong(2);
    drv.makeCorrect(3);
    drv.useHint(1);
    drv.finish();
  });

  const summary = await frame.evaluate(() => (window as any).__irukaSpy.getSummary());
  expect(summary["stats:recordWrong"]).toBe(2);
  expect(summary["stats:recordCorrect"]).toBe(3);
  expect(summary["stats:addHint"]).toBe(1);
  expect(summary["sdk:sendEvent"]).toBeGreaterThan(0);

  // Hub phải nhận COMPLETE (cái này vẫn ở page, không ở iframe)
  await page.waitForFunction(() => {
    const logs = (window as any).__hubTest.getLogs();
    return logs.some((x: any) => x.dir === "GAME → HUB" && x.msg?.type === "COMPLETE");
  }, null, { timeout: 15_000 });
});
