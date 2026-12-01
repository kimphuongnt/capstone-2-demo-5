import { test, expect } from '../fixtures/base-test';
import { room } from '../data/cases.json';

const enabled = process.env.ENABLE_BOOKING_WRITE === 'true';
const storageState = process.env.BOOKING_STORAGE_STATE;

test.skip(!enabled || !storageState, 'Cần bật ENABLE_BOOKING_WRITE và cung cấp BOOKING_STORAGE_STATE.');
test.use({ storageState: enabled ? storageState : undefined, trace: 'off' });

test('[BOOK-05] Xác nhận tạo đặt phòng thành công', { tag: '@booking-write' },
  async ({ page, detail }) => {
    await test.step('Mở phòng mẫu và mở hộp thoại xác nhận', async () => {
      await detail.open(room.path);
      await expect(detail.title(room.title)).toBeVisible();
      await detail.requestBooking();
      await expect(detail.bookingDialog).toBeVisible();
      await expect(detail.bookingDialog.getByText(/Ngày sử dụng:/)).toBeVisible();
      await expect(detail.bookingDialog.getByText(/Lượng khách:\s*01/)).toBeVisible();
    });
    await test.step('Xác nhận đặt phòng và đối chiếu phản hồi máy chủ', async () => {
      const [response] = await Promise.all([
        page.waitForResponse(response =>
          response.request().method() === 'POST' &&
          new URL(response.url()).pathname === '/api/dat-phong',
        ),
        detail.confirmBooking(),
      ]);
      expect(response.ok(), `API đặt phòng trả HTTP ${response.status()}`).toBe(true);
      const payload = response.request().postDataJSON();
      expect(String(payload.maPhong)).toBe(room.path.split('/').at(-1));
      expect(payload.soLuongKhach).toBe(1);
      expect(Date.parse(payload.ngayDi)).toBeGreaterThan(Date.parse(payload.ngayDen));
      const result = await response.json();
      expect(result.message).toEqual(expect.any(String));
      expect(result.message.trim()).not.toBe('');
      await expect(page.getByText(result.message, { exact: true })).toBeVisible();
      await expect(detail.bookingDialog).toBeHidden();
    });
  });
