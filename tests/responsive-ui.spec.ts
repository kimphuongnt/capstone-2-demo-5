import { test, room, hcm } from '../fixtures/ui-test';
for (const [i, path, s] of [
  [0, '/', 'trang chủ'],
  [2, hcm, 'danh sách'],
  [3, room, 'chi tiết'],
] as const) {
  test(`[MOB-0${i + 1}] Chiều rộng ${s} trên di động`, async ({ ui }) => {
    const { page, role, btn, center, cards, shot, answer } = ui;
    await ui.open(path, true);
    await test.step('Kiểm tra tràn ngang và vùng nhìn thấy', async () => {
      let l = i === 0 ? role('img', 'search') : i === 2 ? cards().first() : btn('Đặt phòng');
      if (i === 3) await center(l);
      await page.waitForTimeout(420);
      let w = await page.evaluate(() => document.documentElement.scrollWidth),
        r = (await l.boundingBox())!;
      if (w > 390) {
        await page.evaluate(() => window.scrollTo(500, scrollY));
        await page.waitForTimeout(500);
        await shot('MOB-0' + (i + 1) + '-edge');
        await page.evaluate(() => window.scrollTo(0, scrollY));
      }
      return answer(
        w <= 390 && r && r.x >= -1 && r.x + r.width <= 391,
        'Trang ' +
          w +
          ' px trên màn 390 px. ' +
          (r
            ? 'Phạm vi ngang ' + Math.round(r.x) + '–' + Math.round(r.x + r.width) + ' px.'
            : 'Không thấy thành phần chính.'),
      );
    });
  });
}
