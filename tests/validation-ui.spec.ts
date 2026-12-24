import { test, expect, room } from '../fixtures/ui-test';

test(`[VAL-01] Đặt đúng một đêm qua giao thừa`, async ({ ui }) => {
  const { loc, pick, goDate, closeDates, inMonth, selectMonth, check, answer } = ui;
  await ui.open(room);
  await test.step('Tính 1 đêm, tiền phòng $28 cộng phí $8 là $36.', async () => {
    await goDate();
    const year = await selectMonth(11, 31);
    await pick(31);
    if ((await loc('.rdrMonthPicker select').inputValue()) === '11') await inMonth();
    await pick(1);
    await closeDates();
    const t = await check();
    return answer(
      t.includes('31-12-' + year) &&
        t.includes('01-01-' + (year + 1)) &&
        /X 1 nights?.*Total before taxes 36/.test(t),
      t,
      'Cao',
    );
  });
});

test(`[VAL-02] Ngày cuối tháng 2 năm thường`, async ({ ui }) => {
  const { loc, day, pick, goDate, closeDates, selectMonth, check, shot, answer } = ui;
  await ui.open(room);
  await test.step('Tháng có 28 ngày, ngày 29 không chọn được trong tháng và khoảng đã chọn là 1 đêm.', async () => {
    await goDate();
    const year = await selectMonth(1, 27, true);
    const n = await loc('.rdrDay:not(.rdrDayPassive)').count(),
      invalid = await day(29).count();
    await shot('VAL-02-open');
    await pick(27);
    await pick(28);
    await closeDates();
    const t = await check();
    return answer(
      n === 28 &&
        !invalid &&
        t.includes('27-02-' + year) &&
        t.includes('28-02-' + year) &&
        /X 1 nights?/.test(t),
      n + ' ô ngày, ' + invalid + ' ô ngày 29 hợp lệ. ' + t,
    );
  });
});

test(`[VAL-03] Giữ số khách khi đổi ngày đặt`, async ({ ui }) => {
  const { btn, pick, goDate, closeDates, inMonth, check, answer } = ui;
  await ui.open(room);
  await test.step('Giữ 3 khách, ngày 17–19 và 2 đêm.', async () => {
    await btn('+').click();
    await btn('+').click();
    await goDate();
    await inMonth();
    await pick(17);
    await pick(19);
    await closeDates();
    const t = await check();
    return answer(/17-.*19-.*3 khách.*X 2 nights?/.test(t), t, 'Cao');
  });
});

test(`[VAL-04] Áp dụng giới hạn riêng cho phòng 10`, async ({ ui }) => {
  const { loc, role, btn, check, shot, answer, review } = ui;
  await ui.open('/rooms/ha-noi');
  await test.step('Dừng tại 2, sau đó giảm được về 1.', async () => {
    let l = loc('a[href="/room-detail/10"]').first(),
      t = await l.innerText();
    if (!t.includes('2 khách')) return review('Dữ liệu sức chứa phòng 10 đã thay đổi.');
    await l.click();
    await role('heading', /Hanoi Old Quarter/).waitFor();
    await expect(btn('+')).toBeEnabled();
    await btn('+').click();
    await expect.poll(check).toContain('2 khách');
    if (await btn('+').isEnabled()) await btn('+').click();
    let q = await check();
    await shot('VAL-04-before');
    await btn('–').click();
    let z = await check();
    return answer(
      q.includes('2 khách') && z.includes('1 khách'),
      'Giới hạn trên thẻ 2. Sau lần tăng vượt biên ' +
        q.match(/\d+ khách/)?.[0] +
        ', sau khi giảm ' +
        z.match(/\d+ khách/)?.[0] +
        '.',
      'Cao',
    );
  });
});

test(`[VAL-05] Giới hạn ngày quá khứ ở lịch đặt`, async ({ ui }) => {
  const { page, click, goDate, closeDates, check, shot, answer } = ui;
  await ui.open(room);
  await test.step('Lịch đặt không nhận ngày trước hôm nay qua phím tắt.', async () => {
    await goDate();
    await click('Yesterday');
    await shot('VAL-05-open');
    await closeDates();
    const t = await check(),
      old = await page.evaluate(() => {
        let d = new Date();
        d.setDate(d.getDate() - 1);
        return [d.getDate(), d.getMonth() + 1, d.getFullYear()]
          .map((x) => String(x).padStart(2, '0'))
          .join('-');
      });
    return answer(!t.includes(old), 'Ngày quá khứ ' + old + '. ' + t, 'Cao');
  });
});

test(`[VAL-06] Đổi lại một khoảng ngày đã chọn`, async ({ ui }) => {
  const { loc, pick, goDate, closeDates, inMonth, check, shot, answer } = ui;
  await ui.open(room);
  await test.step('Ngày mới thay cả hai mốc cũ. Tổng giảm từ $148 xuống $64.', async () => {
    await goDate();
    await inMonth();
    const target = await loc('.rdrMonthPicker select').inputValue();
    await pick(10);
    await pick(15);
    await closeDates();
    let t = await check();
    await shot('VAL-06-before');
    await goDate();
    if ((await loc('.rdrMonthPicker select').inputValue()) !== target) await inMonth();
    await pick(12);
    await pick(14);
    await closeDates();
    let u = await check();
    return answer(
      /X 5 nights.*taxes 148/.test(t) && /12-.*14-.*X 2 nights.*taxes 64/.test(u),
      'Tổng cũ ' + t.split('taxes ').at(-1) + '. Lần hai ' + u,
      'Cao',
    );
  });
});
for (const [id, m, path] of [
  ['VAL-07', 1, '/'],
  ['VAL-08', 4, room],
] as const) {
  test(`[${id}] Lịch ${m === 1 ? 'tìm kiếm' : 'đặt phòng'} trên màn hình 390 px`, async ({ ui }) => {
    const { loc, center, dates, goDate, answer } = ui;
    await ui.open(path, true);
    await test.step('Kiểm tra nút chuyển tháng trong vùng nhìn thấy', async () => {
      if (m === 1) await dates().click();
      else await goDate();
      await expect(loc('.rdrNextButton').first()).toBeVisible();
      let l = loc('.rdrNextButton').first();
      await center(l);
      await expect(l).toBeInViewport();
      let z = await l.evaluate((e) => {
        let r = e.getBoundingClientRect(),
          x = r.x + r.width / 2,
          y = r.y + r.height / 2;
        return [Math.round(x), Math.round(y), e.contains(document.elementFromPoint(x, y))] as const;
      });
      return answer(
        z[2],
        'Tâm nút tháng sau (' +
          z[0] +
          ', ' +
          z[1] +
          ') px. ' +
          (z[2] ? 'Nút nhận thao tác.' : 'Không chạm được tại tâm nút sau khi cuộn.'),
      );
    });
  });
}
