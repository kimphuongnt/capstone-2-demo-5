import type { Page } from '@playwright/test';

export class RoomsPage {
  constructor(private readonly page: Page) {}

  get cards() {
    return this.page.getByRole('link').and(this.page.locator('a[href^="/room-detail/"]'));
  }

  cardByLocation(location: string) {
    return this.cards.filter({ hasText: location }).first();
  }

  async openRoom(path: string, title: string) {
    await this.cards
      .and(this.page.locator(`a[href="${path}"]`))
      .filter({ has: this.page.getByText(title, { exact: true }) })
      .click();
  }
}
