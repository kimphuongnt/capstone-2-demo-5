import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { RoomsPage } from '../pages/RoomsPage';
import { RoomDetailPage } from '../pages/RoomDetailPage';

type Pages = {
  home: HomePage;
  rooms: RoomsPage;
  detail: RoomDetailPage;
};

export const test = base.extend<Pages>({
  home: async ({ page }, use) => { await use(new HomePage(page)); },
  rooms: async ({ page }, use) => { await use(new RoomsPage(page)); },
  detail: async ({ page }, use) => { await use(new RoomDetailPage(page)); },
});

export { expect } from '@playwright/test';
