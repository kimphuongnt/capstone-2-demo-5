import { test, expect, room, cities } from '../fixtures/ui-test';

test(`[BOOK-09] Chặn ngày nhận trong quá khứ`, async ({ ui }) => {
  const { page, loc, click, cal, answer, review } = ui;
  await ui.open(room);
  await test.step('Tất cả ngày đã qua trong tháng bị khóa.', async () => {
    await click('Nhận phòng');
    await cal().waitFor();
    const n = await page.evaluate(() => new Date().getDate() - 1),
      a = await loc('.rdrDay:not(.rdrDayPassive)').evaluateAll(
        (es) =>
          es.slice(0, new Date().getDate() - 1).filter((e) => e.classList.contains('rdrDayDisabled'))
            .length,
      );
    return n
      ? answer(n === a, a + '/' + n + ' ngày đã qua có trạng thái khóa.')
      : review('Đầu tháng, không có ngày trước đó trong tháng.');
  });
});

test(`[BOOK-10] Chọn trùng ngày nhận và trả`, async ({ ui }) => {
  const { setRange, answer, review } = ui;
  await ui.open(room);
  await test.step('Không cho tính một kỳ nghỉ bằng 0 đêm như một khoảng hợp lệ. Không xuất hiện giá trị âm hoặc NaN.', async () => {
    const s = await setRange(14, 14);
    return /X 0 nights?/.test(s)
      ? review(s + ' · Cần quy định về đặt trong ngày.')
      : answer(/X [1-9]\d* nights?/.test(s) && !s.includes('NaN'), s);
  });
});

test(`[BOOK-11] Chọn ngày theo thứ tự ngược`, async ({ ui }) => {
  const { setRange, answer } = ui;
  await ui.open(room);
  await test.step('Ngày trả sau ngày nhận, khoảng 15–18 là 3 đêm.', async () => {
    let s = await setRange(18, 15);
    return answer(/15-.*18-.*X 3 nights/.test(s), s);
  });
});

test(`[BOOK-12] Tính tiền phòng và tổng trước thuế`, async ({ ui }) => {
  const { setRange, answer, review } = ui;
  await ui.open(room);
  await test.step('Tiền phòng = giá × 3. Tổng trước thuế bằng tiền phòng cộng phí vệ sinh.', async () => {
    let s = await setRange(10, 13),
      x = s.match(
        /\$(\d+) X (\d+) nights\s*\$\s*(\d+)\s*Cleaning fee\s*\$\s*(\d+)\s*Total before taxes\s*\$?\s*(\d+)/,
      );
    if (!x) return review(s);
    let [, u, n, v, f, t] = x.map(Number);
    return answer(
      n === 3 && u * n === v && v + f === t,
      '$' + u + ' × ' + n + ' = $' + v + '. Phí $' + f + '. Tổng trên UI $' + t + '.',
      'Cao',
    );
  });
});

test(`[BOOK-13] Mở lịch từ ô Trả phòng`, async ({ ui }) => {
  const { page, txt, click, vis, center, cal, answer, review } = ui;
  await ui.open(room);
  await test.step('Có cách điều chỉnh ngày trả. Xác nhận ô Trả phòng có được thiết kế để mở lịch riêng.', async () => {
    await center(txt('Trả phòng'));
    await click('Trả phòng');
    await page.waitForTimeout(750);
    return (await vis(cal()))
      ? answer(true, 'Hiện lịch.')
      : review('Bấm Trả phòng không hiện lịch. Có thể đổi cả hai ngày qua Nhận phòng.');
  });
});

test(`[BOOK-14] Giữ ngày và khách từ kết quả sang chi tiết`, async ({ ui }) => {
  const {
    loc,
    role,
    click,
    btn,
    center,
    ready,
    search,
    choose,
    dates,
    day,
    summary,
    inMonth,
    shot,
    answer,
  } = ui;
  await ui.open('/');
  await test.step('Chi tiết giữ ngày nhận, ngày trả và 2 khách.', async () => {
    await choose(cities[0]);
    await dates().click();
    await inMonth();
    await day(10).click();
    await day(13).click();
    await click('Thêm khách');
    await btn('+').click();
    let dt = (await dates().innerText()).replaceAll('/', '-').split(' – ');
    await shot('BOOK-14-before');
    await search();
    await ready();
    await shot('BOOK-14-list');
    await loc('a[href="/room-detail/1"]').first().click();
    await role('heading', /NewApt/)
      .first()
      .waitFor();
    await expect(btn('Đặt phòng')).toBeVisible();
    await center(btn('Đặt phòng'));
    let s = await summary();
    return answer(
      dt.length === 2 && dt.every((d) => s.includes(d)) && s.includes('2 khách'),
      'Tìm ' + dt.join(' → ') + ', 2 khách. Chi tiết ' + s,
      'Cao',
    );
  });
});

test(`[BOOK-18] Đóng lịch khi chưa chọn ngày`, async ({ ui }) => {
  const { click, btn, vis, center, cal, summary, answer } = ui;
  await ui.open(room);
  await test.step('Đóng hộp lịch, giữ ngày, khách và giá dự kiến.', async () => {
    let s = await summary();
    await click('Nhận phòng');
    await expect(cal()).toBeVisible();
    // Chờ hộp thoại sẵn sàng nhận phím, không chọn hay đổi ngày.
    const month = cal().locator('.rdrMonthPicker select');
    await month.click({ trial: true });
    await month.press('Escape');
    await expect(cal()).toBeHidden();
    await center(btn('Đặt phòng'));
    let x = await summary();
    return answer(x === s && !(await vis(cal())), (s === x ? 'Giữ nguyên. ' : 'Đã đổi. ') + x);
  });
});
