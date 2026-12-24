import { test, expect, hcm } from '../fixtures/ui-test';

test(`[LIST-01] Đối chiếu số lượng và địa điểm`, async ({ ui }) => {
  const { body, cards, answer } = ui;
  await ui.open(hcm);
  await test.step('Số thẻ bằng tiêu đề, đúng thành phố.', async () => {
    const n = Number((await body()).match(/Có (\d+) chỗ ở tại Hồ Chí Minh/)?.[1]),
      a = await cards().allInnerTexts(),
      k = a.filter((t) => !t.includes('tại Hồ Chí Minh')).length;
    return answer(
      n === a.length && !k,
      'Tiêu đề ' + n + ', hiển thị ' + a.length + ' thẻ. Sai địa điểm ' + k + '.',
    );
  });
});

test(`[LIST-02] Thẻ phòng và vùng bản đồ`, async ({ ui }) => {
  const { loc, vis, answer } = ui;
  await ui.open(hcm);
  await test.step('Thấy tên, sức chứa, số giường, giá theo đêm và vùng bản đồ.', async () => {
    const l = loc('a[href="/room-detail/1"]').first(),
      s = await l.innerText(),
      map = await vis(loc('iframe'));
    return answer(
      map && ['NewApt', '3 khách', '1 giường', '28 / đêm'].every((k) => s.includes(k)),
      s.replace(/\n+/g, ' ').slice(0, 160) + '. Khung bản đồ ' + (map ? 'hiển thị.' : 'ẩn.'),
    );
  });
});

test(`[LIST-03] Phản hồi nút trái tim khi chưa đăng nhập`, async ({ ui }) => {
  const { page, url, cards, review } = ui;
  await ui.open(hcm);
  await test.step('Đổi trạng thái hoặc hiển thị hướng dẫn. Chưa có đặc tả lưu yêu thích.', async () => {
    const l = cards().first().locator('button').last(),
      fill = async () => l.locator('svg').evaluate((e) => getComputedStyle(e).fill),
      a = await fill();
    await l.click();
    await page.waitForTimeout(800);
    const z = (await l.count()) ? await fill() : 'đã rời thẻ';
    return review(a + ' → ' + z + '. Đường dẫn ' + url() + '. Chưa xác định yêu cầu cho khách.');
  });
});

test(`[LIST-04] Nút Guest favorite trên thẻ`, async ({ ui }) => {
  const { url, cards, answer } = ui;
  await ui.open(hcm);
  await test.step('Xác định nhãn có mở đúng chi tiết hay có hành vi riêng.', async () => {
    let l = cards().first(),
      h = await l.getAttribute('href');
    await l.getByText('Guest favorite').click();
    await expect.poll(url).toBe(h);
    return answer(url() === h, 'Bấm nhãn mở ' + url() + '.');
  });
});

test(`[LIST-05] Quay lại danh sách bằng trình duyệt`, async ({ ui }) => {
  const { page, loc, txt, url, vis, ready, answer } = ui;
  await ui.open(hcm);
  await test.step('Về danh sách Hồ Chí Minh có lại phòng 1.', async () => {
    const l = loc('a[href="/room-detail/1"]').first();
    await l.click();
    await page.waitForURL('**/room-detail/1');
    await txt('Nhận phòng').waitFor();
    await page.goBack({ waitUntil: 'domcontentloaded' });
    await ready();
    const ok = await vis(l);
    return answer(url() === hcm && ok, 'Back → ' + url() + '. ' + (ok ? 'Có' : 'Thiếu') + ' phòng 1.');
  });
});

test(`[LIST-06] Không còn phòng đủ sức chứa`, async ({ ui }) => {
  const { body, url, cards, empty, answer } = ui;
  await ui.open('/');
  await test.step('Khi không có phòng phù hợp, có thông báo rõ ràng và không còn thẻ phòng.', async () => {
    await empty();
    const n = await cards().count(),
      s = (await body()).match(/Không tìm thấy phòng phù hợp[^\n]+/)?.[0];
    return answer(n === 0 && !!s && url() === '/rooms/ha-noi', s + ' · ' + n + ' thẻ.');
  });
});
