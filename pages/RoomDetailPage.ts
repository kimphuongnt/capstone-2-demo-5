import type { Page } from '@playwright/test';

export class RoomDetailPage {
  constructor(private readonly page: Page) {}

  async open(path: string) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  title(name: string) {
    return this.page.getByRole('heading', { name, exact: true });
  }

  get bookingButton() {
    return this.page.getByRole('button', { name: 'Đặt phòng', exact: true });
  }

  get bookingDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByRole('heading', { name: /Bạn có chắc muốn đặt phòng #/ }),
    });
  }

  get minimumGuestNotice() {
    return this.page.getByText('Phải có tối thiểu 1 khách!', { exact: true });
  }

  get checkIn() {
    return this.page.getByText('Nhận phòng', { exact: true });
  }

  get calendar() {
    return this.page.getByRole('dialog').filter({ has: this.page.locator('.rdrCalendarWrapper') });
  }

  get previousMonthButton() {
    return this.calendar.locator('.rdrPprevButton');
  }

  get nextMonthButton() {
    return this.calendar.locator('.rdrNextButton');
  }

  get currentMonthDays() {
    return this.calendar.locator('.rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled)');
  }

  get guestCount() {
    return this.page.getByText(/^\d+\s+khách$/i, { exact: true });
  }

  get signInNotice() {
    return this.page.getByText('Vui lòng đăng nhập để tiếp tục đặt phòng.', { exact: true });
  }

  get commentSignInNotice() {
    return this.page.getByText('Cần đăng nhập để bình luận', { exact: true });
  }

  async addGuest() {
    await this.page.getByRole('button', { name: '+', exact: true }).click();
  }

  async removeGuest() {
    await this.page.getByRole('button', { name: '–', exact: true }).click();
  }

  async openCalendar() {
    await this.checkIn.click();
  }

  async selectCalendarDay(day: number) {
    await this.currentMonthDays
      .filter({ has: this.page.getByText(String(day), { exact: true }) })
      .click();
  }

  async selectedCalendarMonth() {
    const monthIndex = await this.calendar.locator('.rdrMonthPicker select').inputValue();
    const year = await this.calendar.locator('.rdrYearPicker select').inputValue();
    const month = String(Number(monthIndex) + 1).padStart(2, '0');
    return `${month}-${year}`;
  }

  get nightSummary() {
    return this.page.getByText(/^\$\s*\d+\s+X\s+\d+\s+nights$/, { exact: true });
  }

  dateInSummary(date: string) {
    return this.page.getByText(date, { exact: true });
  }

  async closeCalendar() {
    await this.page.keyboard.press('Escape');
  }

  async confirmBooking() {
    await this.bookingDialog.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  }

  async requestBooking() {
    await this.bookingButton.click();
  }
}
