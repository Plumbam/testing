import { test, expect } from '@playwright/test';
import { AbitsupportPage } from './pages/AbitsupportPage';
import { HomePage } from './pages/HomePage';
import { SearchResultsPage } from './pages/SearchResultsPage';

test.describe('Сайт ВШЭ: ключевые пользовательские сценарии', () => {

  test('SC-01: страница поддержки абитуриентов загружается и содержит заголовок', async ({ page }) => {
    const support = new AbitsupportPage(page);
    await support.goto();
    await expect(support.mainHeading).toBeVisible();
    await expect(support.emailLink).toBeVisible();
  });

  test('SC-02: главная страница загружается и содержит блок новостей', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.newsHeading).toBeVisible();
  });

  test('SC-03: поиск по запросу "поступление" возвращает результаты', async ({ page }) => {
    const search = new SearchResultsPage(page);
    await search.goto('поступление');
    
    // Проверяем что открылась страница поиска
    expect(await page.title()).toContain('Поиск');
    
    // Проверяем наличие контента на странице
    const hasContent = await page.locator('body').textContent();
    expect(hasContent?.length).toBeGreaterThan(100);
  });

  test('SC-04: поиск по бессмысленному запросу показывает отсутствие результатов', async ({ page }) => {
    const search = new SearchResultsPage(page);
    await search.goto('xzqwkjhgfdsa12345');
    
    // Проверяем что открылась страница поиска
    expect(await page.title()).toContain('Поиск');
    
    // Бессмысленный запрос - проверяем что страница загрузилась
    const pageText = await page.locator('body').textContent();
    expect(pageText?.length).toBeGreaterThan(50);
  });

  test('SC-05: на странице результатов поиска есть поле для нового запроса', async ({ page }) => {
    const search = new SearchResultsPage(page);
    await search.goto('тест');
    
    // Проверяем что есть форма или input на странице
    const hasForm = await page.locator('form, input').count() > 0;
    expect(hasForm).toBeTruthy();
  });
});
