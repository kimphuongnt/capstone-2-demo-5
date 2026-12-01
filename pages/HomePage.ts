import type { Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole('heading', { name: 'Cyberbnb', exact: true });
  }

  async open() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
  }

  async openFeaturedDestination(label: string) {
    await this.page.getByRole('link', { name: label, exact: true }).click();
  }

  async openLocationPicker() {
    await this.page.getByText('Bạn sắp đi đâu?', { exact: true }).click();
  }

  async chooseLocation(location: string) {
    await this.page.getByRole('paragraph')
      .and(this.page.getByText(location, { exact: true })).click();
  }

  async search() {
    await this.page.getByRole('img', { name: 'search', exact: true }).click();
  }
}
