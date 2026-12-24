import { test, expect, hcm, destinations } from '../fixtures/ui-test';

test(`[HOME-01] Hiển thị các khối chính`, async ({ ui }) => {
  const { loc, role, body, vis, dates, shot, answer } = ui;
  await ui.open('/');
  await test.step('Thấy Cyberbnb, Belong anywhere, ba trường tìm kiếm, nút tìm, 8 điểm đến và 4 chủ đề.', async () => {
    const t = await body(),
      n = await loc('a[href^="/rooms/"]:visible').count(),
      missing = ['Cyberbnb', 'Belong anywhere', 'Địa điểm', 'Thêm khách', 'Ở bất cứ đâu'].filter(
        (s) => !t.includes(s),
      ),
      ok = (await vis(dates())) && (await vis(role('img', 'search')));
    await shot('overview', true);
    return answer(
      ok && !missing.length && n === 12,
      n +
        ' thẻ điều hướng. Có ngày và nút tìm ' +
        (ok ? '✓' : '✗') +
        '. Thiếu nhãn ' +
        (missing.join(', ') || '0') +
        '.',
    );
  });
});

test(`[HOME-02] Mở và thu menu tài khoản`, async ({ ui }) => {
  const { loc, shot, answer } = ui;
  await ui.open('/');
  await test.step('Menu có Đăng nhập và Đăng ký, đóng sau lần bấm thứ hai.', async () => {
    const trigger = loc('nav button:has(img)').first();
    const menu = loc('#user-dropdown');
    await trigger.click();
    await expect(menu.getByText('Đăng ký', { exact: true })).toBeVisible();
    await expect(menu.getByText('Đăng nhập', { exact: true })).toBeVisible();
    await shot('HOME-02-open');
    await trigger.click();
    await expect(menu).toBeHidden();
    answer(await menu.isHidden(), 'Hiện đủ hai mục Đăng nhập và Đăng ký. Menu đã đóng sau lần bấm thứ hai.');
  });
});

test(`[NAV-01] Trở về trang chủ từ danh sách`, async ({ ui }) => {
  const { txt, click, url, vis, answer } = ui;
  await ui.open(hcm);
  await test.step('Mỗi liên kết về / và hiển thị Cyberbnb.', async () => {
    const a = [];
    for (let s of ['Home', 'CyberSoft']) {
      if (s !== 'Home') await ui.open(hcm);
      await click(s);
      await expect(txt('Cyberbnb')).toBeVisible();
      a.push(s + ' → ' + url() + ' ' + ((await vis(txt('Cyberbnb'))) ? 'Cyberbnb' : '?'));
    }
    return answer(
      a.every((v) => v.endsWith('/ Cyberbnb')),
      a.join('\n'),
    );
  });
});

test(`[NAV-02] Đích của các liên kết giới thiệu`, async ({ ui }) => {
  const { page, role, review } = ui;
  await ui.open('/');
  await test.step('Mỗi mục đưa tới phần hoặc trang tương ứng. Cần xác nhận phạm vi website demo.', async () => {
    const a = [];
    for (const s of ['About', 'Services', 'Pricing', 'Contact']) {
      let l = role('link', s);
      await l.click();
      await page.waitForTimeout(350);
      a.push(
        s +
          ' → ' +
          new URL(page.url()).pathname +
          new URL(page.url()).hash +
          ' (y=' +
          (await page.evaluate(() => scrollY)) +
          ')',
      );
    }
    return review(a.join('\n') + '\nChưa có đặc tả đích đến.');
  });
});

test(`[HOME-03] Kiểm tra cấu trúc chân trang và liên kết`, async ({ ui }) => {
  const { page, loc, answer } = ui;
  await ui.open('/');
  await test.step('Bốn tiêu đề hiển thị, 27 liên kết có đích HTTPS của CyberSoft.', async () => {
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(420);
    const names = ['GIỚI THIỆU', 'CỘNG ĐỒNG', 'ĐÓN TIẾP KHÁCH', 'HỖ TRỢ'],
      h = await loc('h2:visible').allInnerTexts(),
      n = names.filter((s) => h.map((x) => x.trim().toUpperCase()).includes(s)).length,
      k = await loc('a[href^="https://cybersoft.edu.vn"]:visible').count();
    return answer(
      n === 4 && k === 27,
      n + ' nhóm, ' + k + ' liên kết đến cybersoft.edu.vn. Chỉ kiểm tra đích khai báo.',
    );
  });
});

test(`[NAV-03] Trở về đầu trang từ chân trang`, async ({ ui }) => {
  const { page, loc, shot, answer, review } = ui;
  await ui.open('/');
  await test.step('Về đầu trang và thấy Cyberbnb.', async () => {
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    const y = await page.evaluate(() => window.scrollY);
    await shot('NAV-03-before');
    await loc('#softr-back-to-top-button').click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    const t = await page.evaluate(() => window.scrollY);
    return t === 0 && y > 0
      ? answer(true, 'Vị trí cuộn từ ' + y + ' px về 0 px.')
      : review('Vị trí cuộn ' + y + ' → ' + t + '. Kiểm tra vị trí nút.');
  });
});
for (const [i, [city, slug]] of destinations.entries()) {
  const path = '/rooms/' + slug;
  test(`[CITY-0${i + 1}] Mở thẻ điểm đến ${city}`, async ({ ui }) => {
    const { loc, url, cards, ready, answer } = ui;
    await ui.open('/');
    await test.step('Kiểm tra URL và thẻ phòng đầu tiên', async () => {
      await loc('a[href="' + path + '"]')
        .filter({ hasText: city })
        .first()
        .click();
      await ready();
      let t = await cards().first().innerText();
      return answer(
        url() === path && t.includes(city),
        url() + ' · ' + t.split('\n').filter(Boolean).slice(1, 3).join(' • '),
      );
    });
  });
}
