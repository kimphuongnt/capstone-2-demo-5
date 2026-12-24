import { test, expect, hcm, hn, cities } from '../fixtures/ui-test';

test(`[SRC-03] Mở danh sách địa điểm`, async ({ ui }) => {
  const { body, click, answer } = ui;
  await ui.open('/');
  await test.step('Đủ 8 địa điểm và lựa chọn None.', async () => {
    await click('Địa điểm');
    let t = (await body()).split('Tìm kiếm địa điểm').at(-1)!.split('Địa điểm')[0].trim();
    return answer(
      [...cities, 'None'].every((s) => t.includes(s)),
      t.replace(/\n+/g, ', '),
    );
  });
});

test(`[SRC-04] Tìm khi chưa chọn địa điểm`, async ({ ui }) => {
  const { body, url, cards, ready, search, answer } = ui;
  await ui.open('/');
  await test.step('Có thể duyệt danh sách chung. Tiêu đề không để cụm “tại” trống trước dấu •.', async () => {
    await search();
    await ready();
    const t = (await body()).match(/Có [^\n]+chỗ ở[^\n]*/)?.[0] || '';
    return answer(
      url() === '/rooms' && !!t && !/tại\s*•/.test(t),
      url() +
        ' · ' +
        t +
        ' · ' +
        new Set(await cards().evaluateAll((es) => es.map((e) => e.getAttribute('href')))).size +
        ' đích phòng riêng biệt.',
      'Thấp',
    );
  });
});

test(`[SRC-05] Giới hạn dưới số khách tìm kiếm`, async ({ ui }) => {
  const { body, click, btn, answer } = ui;
  await ui.open('/');
  await test.step('Mặc định 1, nút trừ bị vô hiệu hóa.', async () => {
    await click('Thêm khách');
    let t = (await body()).match(/Khách\s*-\s*\d+\s*\+/)?.[0],
      dis = await btn('-').isDisabled();
    return answer(
      !!t && t.includes('1') && dis,
      (t || '?').replace(/\s+/g, ' ') + ' · Nút trừ ' + (dis ? 'bị khóa.' : 'đang bật.'),
    );
  });
});

test(`[SRC-06] Áp dụng thay đổi số khách vào kết quả`, async ({ ui }) => {
  const { body, click, btn, cards, ready, search, choose, shot, answer } = ui;
  await ui.open('/');
  await test.step('Bộ chọn còn 2 và các phòng hiển thị có sức chứa ít nhất 2.', async () => {
    await choose(cities[0]);
    await click('Thêm khách');
    await btn('+').click();
    await btn('+').click();
    await btn('-').click();
    await shot('SRC-06-before');
    await search();
    await ready();
    await click('Thêm khách');
    await expect(btn('-')).toBeVisible();
    const after = (await body()).match(/Khách\s*-\s*(\d+)\s*\+/)?.[1],
      ns = (await cards().allInnerTexts()).map((t) => Number(t.match(/(\d+) khách/i)?.[1]));
    return answer(
      after === '2' && ns.every((n) => n >= 2),
      'Bộ chọn sau tìm là ' +
        after +
        ' khách. ' +
        ns.filter((n) => n < 2).length +
        '/' +
        ns.length +
        ' phòng dưới 2 khách.',
    );
  });
});

test(`[SRC-07] Tìm theo khoảng ngày đã chọn`, async ({ ui }) => {
  const { body, ready, search, choose, dates, day, inMonth, shot, answer } = ui;
  await ui.open('/');
  await test.step('Thanh tìm và tiêu đề kết quả giữ đúng khoảng 3 đêm.', async () => {
    await choose('Hà Nội');
    await dates().click();
    await inMonth();
    await day(10).click();
    await day(13).click();
    await expect(dates()).toHaveText(/10\/.*13\//);
    const t = await dates().innerText();
    await shot('SRC-07-before');
    await search();
    await ready();
    const h = (await body()).match(/Có [^\n]+chỗ ở[^\n]*/)?.[0] || '';
    return answer(/10\/.*13\//.test(t) && h.includes(t) && h.includes('Hà Nội'), t + ' → ' + h);
  });
});

test(`[SRC-08] Đổi điểm đến ngay trên danh sách`, async ({ ui }) => {
  const { url, cards, search, choose, answer } = ui;
  await ui.open(hcm);
  await test.step('Đổi tuyến sang /rooms/da-lat và phòng đầu ở Đà Lạt.', async () => {
    await choose('Đà Lạt');
    await search();
    await expect(cards().first()).toContainText('Đà Lạt');
    const s = (await cards().first().innerText()).split('\n').filter(Boolean)[1];
    return answer(url() === '/rooms/da-lat' && s.includes('Đà Lạt'), url() + ' · ' + s);
  });
});

test(`[SRC-09] Kiểm tra ngày nhanh Yesterday`, async ({ ui }) => {
  const { page, txt, dates, shot, answer } = ui;
  await ui.open('/');
  await test.step('Không đặt ngày nhận đã qua trên thanh tìm kiếm.', async () => {
    await dates().click();
    await expect(txt('Yesterday').first()).toBeVisible();
    await shot('SRC-09-before');
    const l = txt('Yesterday').first();
    if (await l.isEnabled()) await l.click();
    let s = await dates().innerText(),
      past = await page.evaluate(() => {
        let t = new Date();
        t.setDate(t.getDate() - 1);
        return [t.getDate(), t.getMonth() + 1, t.getFullYear()]
          .map((x) => String(x).padStart(2, '0'))
          .join('/');
      });
    return answer(!s.includes(past), 'Hôm qua ' + past + '. Thanh tìm hiển thị ' + s);
  });
});

test(`[SRC-10] Bỏ lựa chọn địa điểm bằng None`, async ({ ui }) => {
  const { page, body, click, choose, answer, review } = ui;
  await ui.open('/');
  await test.step('Nhãn trở về Bạn sắp đi đâu?, bỏ lựa chọn trước.', async () => {
    await choose('Cần Thơ');
    await click('Địa điểm');
    await click('None');
    await expect(page.getByText('Bạn sắp đi đâu?', { exact: true })).toBeVisible();
    let s = (await body()).split('Địa điểm').at(-1)!.slice(0, 32);
    return s.includes('Bạn sắp đi đâu?')
      ? answer(true, 'Nhãn trở về Bạn sắp đi đâu?')
      : review('Nhãn sau chọn None là ' + s);
  });
});

test(`[SRC-11] Tìm lại sau kết quả trống`, async ({ ui }) => {
  const { body, click, btn, cards, ready, search, empty, shot, answer } = ui;
  await ui.open('/');
  await test.step('Thông báo trống biến mất, xuất hiện phòng phù hợp ở Hà Nội.', async () => {
    await empty();
    await shot('SRC-11-before');
    await click('Thêm khách');
    for (let i = 12; i > 1; i--) await btn('-').click();
    await search();
    await ready();
    const n = await cards().count();
    return answer(
      n > 0 &&
        !(await body()).includes('Không tìm thấy') &&
        (await cards().first().innerText()).includes('Hà Nội'),
      'Sau khi giảm còn 1 khách, hiển thị ' +
        n +
        ' thẻ. ' +
        ((await body()).match(/Có [^\n]+chỗ ở[^\n]*/)?.[0] || ''),
    );
  });
});

test(`[SRC-12] Đối chiếu các khoảng ngày nhanh với giới hạn lịch`, async ({ ui }) => {
  const { page, txt, click, vis, dates, shot, answer } = ui;
  await ui.open('/');
  await test.step('Phím tắt không đặt ngày bắt đầu trước giới hạn ngày hiện tại của lịch.', async () => {
    const arr = [];
    let past = 0;
    for (let [i, t] of ['Today', 'This Week', 'Last Week', 'This Month', 'Last Month'].entries()) {
      if (!(await vis(txt(t)))) await dates().click();
      await click(t);
      await page.waitForTimeout(400);
      let v = await dates().innerText();
      arr.push(t + ' · ' + v);
      if (
        v.slice(0, 10).split('/').reverse().join('-') <
        (await page.evaluate(() => new Date().toLocaleDateString('sv-SE')))
      )
        past++;
      if (i < 4) await shot('SRC-12-' + i);
    }
    return answer(!past, arr.join('\n'));
  });
});

test(`[SRC-13] Tìm Phú Quốc trên màn hình nhỏ`, async ({ ui }) => {
  const { page, url, cards, ready, heading, search, choose, shot, answer } = ui;
  await ui.open('/', true);
  await test.step('Mở /rooms/phu-quoc, có phòng và các thẻ đều thuộc Phú Quốc.', async () => {
    await choose('Phú Quốc');
    await expect(page.getByText('Phú Quốc', { exact: true }).first()).toBeVisible();
    await shot('SRC-13-before');
    await search();
    await ready();
    const a = await cards().allInnerTexts(),
      n = a.filter((s) => s.includes('tại Phú Quốc')).length;
    return answer(
      url() === '/rooms/phu-quoc' && n === a.length && n > 0,
      url() + ' · ' + n + '/' + a.length + ' thẻ đúng thành phố. ' + (await heading()),
    );
  });
});

test(`[SRC-14] Tìm khách đúng ngưỡng sức chứa`, async ({ ui }) => {
  const { click, btn, cards, ready, heading, search, choose, shot, answer } = ui;
  await ui.open('/');
  await test.step('Giữ phòng đủ 3 khách, loại phòng chỉ chứa 2 khách.', async () => {
    await choose('Hà Nội');
    await click('Thêm khách');
    for (let i = 0; i < 2; i++) await btn('+').click();
    await shot('SRC-14-before');
    await search();
    await ready();
    let q = (await cards().allInnerTexts()).map((t) => Number(t.match(/(\d+) khách/)?.[1]));
    return answer(
      q.includes(3) && q.every((x) => x >= 3),
      (await heading()) + ' · Sức chứa lần lượt ' + q.join(', ') + ' khách.',
    );
  });
});

test(`[SRC-15] Đổi ngày khi đã chọn nơi và số khách`, async ({ ui }) => {
  const { body, click, btn, choose, dates, pick, inMonth, answer } = ui;
  await ui.open('/');
  await test.step('Vẫn đủ tên địa điểm, 2 khách và hai ngày đã chọn.', async () => {
    await choose('Hà Nội');
    await click('Thêm khách');
    await btn('+').click();
    await dates().click();
    await inMonth();
    await pick(11);
    await pick(14);
    await click('Thêm khách');
    await expect(btn('-')).toBeVisible();
    const t = (await body()).split('Địa điểm').at(-1)!.split('Loại nơi ở')[0].replace(/\s+/g, ' ').trim();
    return answer(/Hà Nội.*11\/.*14\/.*Khách\s*-\s*2\s*\+/.test(t), t);
  });
});

test(`[SRC-16] Tìm lại từ danh sách sau khi xóa địa điểm`, async ({ ui }) => {
  const { page, click, url, ready, heading, search, shot, answer } = ui;
  await ui.open(hn);
  await test.step('Quay về /rooms, không còn giới hạn Hà Nội.', async () => {
    await click('Địa điểm');
    await click('None');
    await shot('SRC-16-before');
    await search();
    await page.waitForURL('**/rooms');
    await ready();
    const t = await heading();
    return answer(url() === '/rooms' && !!t && !t.includes('Hà Nội'), url() + ' · ' + t);
  });
});
for (let [i, s] of ['Loại nơi ở', 'Giá', 'Đặt ngay', 'Phòng và phòng ngủ', 'Bộ lọc khác'].entries()) {
  test(`[FLT-0${i + 1}] Phản hồi bộ lọc ${s}`, async ({ ui }) => {
    const { page, loc, body, btn, url, review } = ui;
    await ui.open(hcm);
    await test.step('Đối chiếu giao diện trước và sau khi bấm bộ lọc', async () => {
      const l = btn(s),
        state = async () =>
          [
            await body(),
            await l.evaluate((e) => e.outerHTML),
            await loc('[role=dialog]:visible').count(),
            url(),
          ].join('~'),
        a = await state();
      await l.click();
      await page.waitForTimeout(1000);
      return review(
        (await state()) === a
          ? 'Sau 1 giây, nội dung, nút, hộp thoại và URL không đổi. Chưa xác nhận chức năng lọc.'
          : 'Có thay đổi giao diện. Chưa có quy tắc lọc được xác nhận.',
      );
    });
  });
}
