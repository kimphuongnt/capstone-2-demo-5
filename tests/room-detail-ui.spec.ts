import { test, expect, room, hcm, hn, cities } from '../fixtures/ui-test';

test(`[ROOM-02] Thông tin phòng khớp với thẻ`, async ({ ui }) => {
  const { page, loc, role, body, answer } = ui;
  await ui.open(hcm);
  await test.step('Giá mỗi đêm và số khách bằng giá trị trên thẻ.', async () => {
    let l = loc('a[href="/room-detail/1"]').first(),
      s = await l.innerText(),
      price = s.match(/\$\s*(\d+)/)?.[1],
      qty = s.match(/(\d+) khách/)?.[1];
    await l.click();
    await role('heading', /NewApt/)
      .first()
      .waitFor();
    await expect(page.getByText(/\$\d+\/ night/).first()).toBeVisible();
    let t = await body(),
      a = t.match(/\$(\d+)\/ night/)?.[1],
      b = t.match(/(\d+) Khách/)?.[1];
    return answer(
      !!price && !!qty && price === a && qty === b,
      'Thẻ $' + price + ' · ' + qty + ' khách. Chi tiết $' + a + ' · ' + b + ' khách.',
      'Cao',
    );
  });
});

test(`[ROOM-03] Xem trước và đóng ảnh`, async ({ ui }) => {
  const { page, loc, vis, shot, answer } = ui;
  await ui.open(room);
  await test.step('Ảnh lớn tải được và đóng bằng Esc.', async () => {
    const l = loc('.ant-image-preview-wrap img:visible');
    await loc('.ant-image').first().click();
    await l.first().waitFor();
    await expect
      .poll(() => l.first().evaluate((e) => (e as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
    let w = await l.first().evaluate((e) => (e as HTMLImageElement).naturalWidth);
    await shot('ROOM-03-open');
    await page.keyboard.press('Escape');
    await expect(l.first()).toBeHidden();
    let closed = !(await vis(l));
    return answer(w > 0 && closed, 'Chiều rộng ảnh gốc ' + w + ' px. ' + (closed ? 'Đã đóng.' : 'Vẫn mở.'));
  });
});

test(`[ROOM-04] Quay lại theo liên kết thành phố`, async ({ ui }) => {
  const { click, url, cards, ready, answer } = ui;
  await ui.open(room);
  await test.step('Mở lại danh sách Hồ Chí Minh.', async () => {
    await click('Hồ Chí Minh, Việt Nam');
    await ready();
    return answer(
      url() === hcm && (await cards().first().innerText()).includes(cities[0]),
      url() + ' · ' + (await cards().first().innerText()).split('\n').filter(Boolean)[1],
    );
  });
});

test(`[ROOM-05] Thu gọn tiện nghi phòng`, async ({ ui }) => {
  const { page, txt, btn, vis, center, shot, answer } = ui;
  await ui.open(room);
  await test.step('Bấm ẩn làm giảm số mục hoặc chuyển nút sang mở rộng.', async () => {
    const l = btn('Ẩn bớt tiện nghi'),
      count = async () =>
        (
          await Promise.all(
            ['Wifi', 'Tivi', 'Bãi đỗ xe', 'Bàn ủi', 'Hồ bơi', 'Máy giặt'].map((x) => vis(txt(x))),
          )
        ).filter(Boolean).length;
    await center(l);
    await expect(l).toBeVisible();
    let n = await count();
    await shot('ROOM-05-before');
    await l.click();
    await page.waitForTimeout(1100);
    let k = await count(),
      same = await vis(l);
    return answer(
      k < n || !same,
      n + ' → ' + k + ' mục. ' + (same ? 'Nhãn vẫn là “Ẩn bớt tiện nghi”.' : 'Nhãn đã đổi.'),
      'Thấp',
    );
  });
});

test(`[ROOM-06] Dịch mô tả phòng`, async ({ ui }) => {
  const { page, body, btn, center, shot, review } = ui;
  await ui.open(room);
  await test.step('Nội dung chuyển sang tiếng Anh hoặc hiển thị phản hồi xử lý.', async () => {
    const l = btn('Dịch sang tiếng Anh'),
      part = async () => (await body()).split('Miễn phí hủy').at(-1)!.split('/ night')[0];
    await center(l);
    await expect(l).toBeVisible();
    let a = await part();
    await shot('ROOM-06-before');
    await l.click();
    await page.waitForTimeout(2300);
    let z = await part();
    return a === z
      ? review('Nhãn và mô tả vẫn bằng tiếng Việt sau 2,3 giây. Chưa xác nhận hỗ trợ dịch.')
      : review('Có thay đổi, cần kiểm tra chất lượng bản dịch.');
  });
});

test(`[ROOM-07] Kiểm tra hai liên kết Hiển thị thêm`, async ({ ui }) => {
  const { page, loc, txt, body, center, review } = ui;
  await ui.open(room);
  await test.step('Có nội dung mở rộng hoặc hộp thoại. Xác minh yêu cầu cho demo.', async () => {
    let a = [];
    for (let l of [txt('Hiển thị thêm').first(), txt('Hiển thị thêm').last()]) {
      await center(l);
      let before = (await body()).split('Nhận phòng')[0];
      await l.click();
      await page.waitForTimeout(420);
      a.push(
        before !== (await body()).split('Nhận phòng')[0] || !!(await loc('[role=dialog]:visible').count()),
      );
      await page.keyboard.press('Escape');
    }
    return review(
      a.filter(Boolean).length +
        '/2 thao tác thay đổi văn bản hoặc hiện hộp thoại. Cần xác nhận nội dung mở rộng.',
    );
  });
});

test(`[REV-02] Ngày hiển thị của bình luận`, async ({ ui }) => {
  const { page, txt, body, center, answer, review } = ui;
  await ui.open(room);
  await test.step('Không hiện chuỗi lỗi Invalid date cho người xem.', async () => {
    // Bình luận có thể tải sau thông tin phòng.
    await expect(txt('Bình luận').first()).toBeVisible();
    const empty = txt(/Chưa có bình luận/).last();
    if (await empty.isVisible()) {
      try {
        await empty.waitFor({ state: 'hidden', timeout: 12000 });
      } catch (error) {
        if (await empty.isVisible()) return review('Danh sách chưa có dữ liệu sau 12 giây.');
        throw error;
      }
    }
    let t = (await body()).split('\nBình luận\n').at(-1)!.split('GIỚI THIỆU')[0],
      n = (t.match(/Invalid date/g) || []).length;
    if (n) await center(txt('Invalid date').first());
    else await center(txt('Bình luận').first());
    return /Chưa có bình luận/.test(t)
      ? review('Danh sách chưa có dữ liệu.')
      : answer(n === 0, 'Tìm thấy ' + n + ' lần “Invalid date” trong khu vực bình luận.', 'Thấp');
  });
});

test(`[ROOM-08] Chọn đúng hai phòng trùng tên`, async ({ ui }) => {
  const { page, loc, txt, role, body, url, ready, shot, answer, review } = ui;
  await ui.open(hn);
  await test.step('Chi tiết có đúng mã và giá tương ứng dù tên trùng nhau.', async () => {
    let titles = [],
      arr = [],
      valid = true;
    for (const id of [11, 12]) {
      let path = '/room-detail/' + id,
        l = loc('a[href="' + path + '"]').first(),
        t = await l.innerText(),
        title = t.split('\n').filter(Boolean)[2],
        price = t.match(/\$\s*(\d+)/)?.[1];
      titles.push(title);
      await l.click();
      await role('heading', title).waitFor();
      await expect(txt(/\$\d+\/ night/).first()).toBeVisible();
      let d = (await body()).match(/\$(\d+)\/ night/)?.[1];
      valid = valid && !!d && price === d && url() === path;
      arr.push(url() + ' · thẻ $' + price + ', chi tiết $' + d);
      if (id === 11) {
        await shot('ROOM-08-before');
        await page.goBack({ waitUntil: 'domcontentloaded' });
        await ready();
      }
    }
    return titles[0] === titles[1]
      ? answer(valid, arr.join('\n'), 'Cao')
      : review('Hai tên phòng đã thay đổi.');
  });
});

test(`[ROOM-09] Phóng to và thu nhỏ ảnh`, async ({ ui }) => {
  const { loc, preview, shot, answer } = ui;
  await ui.open(room);
  await test.step('Ảnh rộng hơn sau khi phóng to và trở lại kích thước đầu khi thu nhỏ.', async () => {
    const l = await preview(),
      size = async () => Math.round((await l.boundingBox())!.width),
      x = await size();
    await loc('[aria-label="zoom-in"]:visible').first().click();
    await expect.poll(size).toBeGreaterThan(x);
    await l.click({ trial: true });
    let y = await size();
    await shot('ROOM-09-before');
    await loc('[aria-label="zoom-out"]:visible').first().click();
    await expect.poll(async () => Math.abs((await size()) - x)).toBeLessThan(2);
    let z = await size();
    return answer(y > x && Math.abs(z - x) < 2, [x, y, z].join(' → ') + ' px.', 'Thấp');
  });
});

test(`[ROOM-10] Xoay ảnh và đóng bằng nút X`, async ({ ui }) => {
  const { loc, url, vis, preview, shot, answer } = ui;
  await ui.open(room);
  await test.step('Chiều rộng và chiều cao hoán đổi. Nút đóng đưa về đúng phòng.', async () => {
    let l = await preview(),
      a = (await l.boundingBox())!;
    await loc('[aria-label="rotate-right"]:visible').first().click();
    await expect.poll(async () => Math.abs((await l.boundingBox())!.width - a.height)).toBeLessThan(2);
    let z = (await l.boundingBox())!;
    await shot('ROOM-10-open');
    await loc('[class*="preview"] [aria-label=close]:visible').first().click();
    await expect(l).toBeHidden();
    let hidden = !(await vis(l));
    return answer(
      Math.abs(a.width - z.height) < 2 && Math.abs(a.height - z.width) < 2 && hidden && url() === room,
      [a, z].map((q) => Math.round(q.width) + '×' + Math.round(q.height)).join(' → ') +
        ' px. ' +
        (hidden ? 'Đã đóng.' : 'Chưa đóng.'),
      'Thấp',
    );
  });
});

test(`[ROOM-11] Tải lại trực tiếp trang chi tiết Hà Nội`, async ({ ui }) => {
  const { page, loc, txt, role, btn, url, vis, answer } = ui;
  await ui.open(hn);
  await test.step('Giữ đúng phòng sau khi tải lại và có thể mở khu vực đặt phòng.', async () => {
    const l = loc('a[href="/room-detail/10"]').first(),
      title = (await l.innerText()).split('\n').filter(Boolean)[2];
    await l.click();
    await role('heading', title).waitFor();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await role('heading', title).waitFor();
    await expect(btn('Đặt phòng')).toBeVisible();
    let city = await vis(txt('Hà Nội, Việt Nam')),
      booked = await vis(btn('Đặt phòng'));
    return answer(
      city && booked && url() === '/room-detail/10',
      url() + ' · ' + title + '. Hà Nội ' + (city ? '✓' : '✗') + ', nút đặt ' + (booked ? '✓' : '✗') + '.',
    );
  });
});
