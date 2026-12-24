import { test as base, expect } from './base-test';
import type { Locator, Page, TestInfo } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import type { RoomDetailPage } from '../pages/RoomDetailPage';
import { room as sample } from '../data/cases.json';

export const room = sample.path,
  hcm = '/rooms/ho-chi-minh',
  hn = '/rooms/ha-noi';
export const destinations = [
  ['Hồ Chí Minh', 'ho-chi-minh'],
  ['Cần Thơ', 'can-tho'],
  ['Nha Trang', 'nha-trang'],
  ['Hà Nội', 'ha-noi'],
  ['Phú Quốc', 'phu-quoc'],
  ['Đà Nẵng', 'da-nang'],
  ['Đà Lạt', 'da-lat'],
  ['Phan Thiết', 'phan-thiet'],
] as const;
export const cities = destinations.map(([name]) => name);

function createUi(page: Page, home: HomePage, detail: RoomDetailPage, info: TestInfo) {
  const loc = (selector: string) => page.locator(selector);
  const txt = (name: string | RegExp) => page.getByText(name, { exact: true });
  const role = (kind: Parameters<Page['getByRole']>[0], name: string | RegExp) =>
    page.getByRole(kind, { name, exact: true });
  const body = () => loc('body').innerText();
  const click = (name: string) => txt(name).first().click();
  const btn = (name: string) => role('button', name);
  const url = () => new URL(page.url()).pathname;
  const vis = (locator: Locator) => locator.first().isVisible();
  const center = (locator: Locator) =>
    locator.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const cards = () => loc('a[href^="/room-detail/"]');
  const ready = () => expect(cards().first()).toBeVisible();
  const heading = async () => (await body()).match(/Có [^\n]+chỗ ở[^\n]*/)?.[0] || '';
  const search = () => home.search();
  const choose = async (city: string) => {
    await click('Địa điểm');
    await home.chooseLocation(city);
  };
  const dates = () => txt(/\d\d\/\d\d\/\d{4} –/).first();
  const cal = () => loc('.rdrCalendarWrapper:visible');
  const day = (n: number) =>
    cal()
      .locator('.rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled)')
      .filter({ has: txt(String(n)) })
      .first();
  const pick = async (n: number) => {
    await day(n).click();
  };
  const summary = async () =>
    (await body())
      .split('Nhận phòng')
      .at(-1)!
      .split('Các tiện ích')[0]
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 240);
  const goDate = async () => {
    await detail.openCalendar();
    await expect(cal()).toBeVisible();
  };
  const closeDates = async () => {
    await detail.closeCalendar();
    await expect(cal()).toBeHidden();
  };
  const inMonth = async () => {
    const month = cal().locator('.rdrMonthPicker select').first();
    const before = await month.inputValue();
    await cal().locator('.rdrNextButton').click();
    await expect(month).not.toHaveValue(before);
  };
  // Ngày biên được tính từ tháng thực tế trên lịch, kể cả sau khi sang năm mới.
  const selectMonth = async (month: number, firstDay: number, nonLeap = false) => {
    for (let i = 0; i <= 24; i++) {
      const value = await detail.selectedCalendarMonth();
      const [currentMonth, year] = value.split('-').map(Number);
      if (
        currentMonth === month + 1 &&
        (!nonLeap || new Date(year, 2, 0).getDate() === 28) &&
        (await day(firstDay).count())
      )
        return year;
      await inMonth();
    }
    throw new Error('Không tìm được tháng hợp lệ để kiểm tra ngày biên');
  };
  const setRange = async (a: number, b: number) => {
    await goDate();
    await inMonth();
    await pick(a);
    await pick(b);
    await closeDates();
    await center(detail.bookingButton);
    return summary();
  };
  const check = async () => {
    await center(detail.bookingButton);
    return summary();
  };
  const empty = async () => {
    await choose('Hà Nội');
    await click('Thêm khách');
    for (let i = 1; i < 12; i++) await btn('+').click();
    await search();
    await expect(txt(/Không tìm thấy phòng phù hợp/).first()).toBeVisible();
  };
  const preview = async () => {
    await loc('.ant-image').first().click();
    const l = loc('.ant-image-preview-wrap img:visible').first();
    await expect(l).toBeVisible();
    await expect.poll(() => l.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    // Ant Design phóng ảnh trong lúc mở. Chỉ đo khi khung và ảnh đã đứng yên.
    await l.evaluate(async (img) => {
      await new Promise(requestAnimationFrame);
      const overlay = img.closest('.ant-image-preview-wrap') ?? img;
      await Promise.allSettled(
        overlay.getAnimations({ subtree: true })
          .filter((a) => a.effect?.getTiming().iterations !== Infinity)
          .map((a) => a.finished),
      );
    });
    await l.click({ trial: true });
    return l;
  };
  const open = (path: string, mobile = false) =>
    base.step('Mở ' + path, async () => {
      if (mobile) await page.setViewportSize({ width: 390, height: 844 });
      if (path === '/') {
        await home.open();
        await expect(txt('Phan Thiết').first()).toBeVisible();
      } else if (path === room) {
        await detail.open(path);
        await expect(detail.title(sample.title)).toBeVisible();
        await expect(detail.bookingButton).toBeVisible();
      } else {
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        await ready();
      }
    });
  const shot = async (name: string, fullPage = false) =>
    info.attach(name, {
      body: await page.screenshot({ fullPage, animations: 'disabled' }),
      contentType: 'image/png',
    });
  const answer = (ok: boolean | null, actual: string, priority = 'Trung bình') => {
    info.annotations.push({ type: 'Actual', description: actual });
    if (!ok) info.annotations.push({ type: 'Priority', description: priority });
    expect(ok, actual).toBe(true);
  };
  // Playwright không có trạng thái Blocked. Chỉ đánh dấu sau khi đã quan sát UI.
  const review = (reason: string) => {
    info.annotations.push({ type: 'Blocked', description: reason });
    base.skip(true, 'Blocked · ' + reason);
  };
  return {
    page,
    loc,
    txt,
    role,
    body,
    click,
    btn,
    url,
    vis,
    center,
    cards,
    ready,
    heading,
    search,
    choose,
    dates,
    cal,
    day,
    pick,
    summary,
    goDate,
    closeDates,
    inMonth,
    selectMonth,
    setRange,
    check,
    empty,
    preview,
    open,
    shot,
    answer,
    review,
  };
}

export const test = base.extend<{ ui: ReturnType<typeof createUi> }>({
  locale: 'vi-VN',
  timezoneId: 'Asia/Ho_Chi_Minh',
  serviceWorkers: 'block',
  ui: async ({ page, home, detail }, use, info) => {
    await page
      .context()
      .route('**/*', (route) =>
        ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method()) ? route.continue() : route.abort(),
      );
    const ui = createUi(page, home, detail, info);
    await use(ui);
    if (info.annotations.some((a) => a.type === 'Blocked') && !page.isClosed())
      await ui.shot('Quan sát trước khi chờ xác nhận');
  },
});

export { expect };
