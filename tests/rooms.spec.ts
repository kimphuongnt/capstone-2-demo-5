import { test, expect } from '../fixtures/base-test';
import { destinations, room, search } from '../data/cases.json';

for (const destination of destinations) {
  test(`[${destination.id}] Mở danh sách phòng ${destination.location}`, {
    tag: '@smoke',
  }, async ({ page, home, rooms }) => {
    await test.step('Mở trang chủ Cyberbnb', async () => {
      await home.open();
      await expect(home.heading).toBeVisible();
    });
    await test.step(`Chọn lối tắt ${destination.shortcut}`, async () => {
      await home.openFeaturedDestination(destination.shortcut);
    });
    await test.step('Kiểm tra đường dẫn và thẻ phòng đúng địa điểm', async () => {
      await expect(page).toHaveURL(new RegExp(`/rooms/${destination.slug}$`));
      await expect(rooms.cardByLocation(destination.location)).toBeVisible();
    });
  });
}

test('[ROOM-01] Mở đúng phòng đã chọn từ danh sách', async ({ page, home, rooms, detail }) => {
  await test.step('Mở danh sách phòng Hồ Chí Minh', async () => {
    await home.open();
    await home.openFeaturedDestination(room.locationShortcut);
  });
  await test.step('Chọn phòng theo tên trong bộ dữ liệu', async () => {
    await rooms.openRoom(room.path, room.title);
  });
  await test.step('Kiểm tra tên phòng và nút đặt phòng', async () => {
    await expect(page).toHaveURL(new RegExp(`${room.path}$`));
    await expect(detail.title(room.title)).toBeVisible();
    await expect(detail.bookingButton).toBeVisible();
  });
});

for (const destination of search) {
  test(`[${destination.id}] Tìm phòng theo địa điểm ${destination.location}`, async ({ page, home, rooms }) => {
    await test.step('Mở trang chủ và mở bộ chọn địa điểm', async () => {
      await home.open();
      await home.openLocationPicker();
    });
    await test.step(`Chọn ${destination.location} và bấm tìm kiếm`, async () => {
      await home.chooseLocation(destination.location);
      await home.search();
    });
    await test.step('Kiểm tra danh sách có kết quả đúng địa điểm', async () => {
      await expect(page).toHaveURL(new RegExp(`/rooms/${destination.slug}$`));
      await expect(rooms.cardByLocation(destination.location)).toBeVisible();
    });
  });
}
