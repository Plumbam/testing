// Сценарии на каталоге образовательных программ НИУ ВШЭ (https://www.hse.ru/education/programs/).
// Проверяем инварианты (связь «выдача ↔ счётчик», состав выдачи по уровню), а не сегодняшние числа:
// приёмная кампания и состав программ меняются, тест должен проходить и завтра.
const { test, expect } = require('@playwright/test');

const CATALOG = '/education/programs/';

// «Найдено: 124 программы» → 124
async function counterValue(page) {
  const text = await page.getByText(/^Найдено:/).innerText();
  const match = text.match(/(\d[\d\s]*)/);
  return Number(match[1].replace(/\s/g, ''));
}

test('S1. Поиск «экономика»: число карточек равно счётчику «Найдено»', async ({ page }) => {
  await page.goto(CATALOG);                                                    // вход
  const unfiltered = await counterValue(page);                                 // программ без запроса
  const search = page.getByPlaceholder('Найти программу...');
  await search.fill('экономика');                                              // действие
  await expect(page).toHaveURL(/q=%D1%8D%D0%BA/);                              // запрос применился
  await page.getByRole('combobox').selectOption('all');                        // показать все

  const cards = page.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) });
  await expect(cards.first()).toBeVisible();                                   // выдача не пустая
  // Счётчик и выдача обновляются асинхронно после ввода — ждём, пока они сойдутся (без sleep)
  await expect(async () => {
    const total = await counterValue(page);
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThan(unfiltered);                                    // поиск реально сузил каталог
    expect(await cards.count()).toBe(total);                                   // проверка: счётчик = карточки
  }).toPass({ timeout: 15_000 });
});

test('S2. Бессмысленный запрос: «Найдено: 0 программ» и сообщение «Программ не найдено»', async ({ page }) => {
  await page.goto(CATALOG);
  await page.getByPlaceholder('Найти программу...').fill('zzqxjw');

  await expect(page.getByText(/^Найдено:/)).toHaveText(/Найдено:\s*0 программ/);
  await expect(page.getByText('Программ не найдено')).toBeVisible();
  await expect(page.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) })).toHaveCount(0);
});

test('S3. Уровень «магистратуры»: адрес и заголовок меняются, в выдаче только программы со степенью «Магистр»', async ({ page }) => {
  await page.goto(CATALOG);
  await page.locator('h1').getByText('бакалавриата').first().click();          // раскрыть выбор уровня
  await page.getByText('магистратуры', { exact: true }).click();

  await expect(page).toHaveURL(/\/education\/magister/);
  await expect(page).toHaveTitle(/Программы магистратуры/);
  await page.getByRole('combobox').selectOption('all');

  const cards = page.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) });
  await expect(async () => {
    expect(await cards.count()).toBe(await counterValue(page));
  }).toPass({ timeout: 15_000 });
  // Ссылки у части программ ведут на поддомены (design.hse.ru, art.hse.ru), поэтому проверяем не адрес,
  // а подпись степени на карточке: в выдаче магистратуры не должно быть ни одной карточки без «Магистр»
  await expect(cards.filter({ hasNotText: 'Магистр' })).toHaveCount(0);
});

test('S4. «Показывать по»: 20 → ровно 20 карточек; «Все» → столько, сколько в счётчике', async ({ page }) => {
  await page.goto(CATALOG);
  const cards = page.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) });
  const pageSize = page.getByRole('combobox');

  await expect(pageSize).toHaveValue('20');
  const total = await counterValue(page);
  test.skip(total <= 20, 'программ меньше 20 — проверять пагинацию не на чем');
  await expect(cards).toHaveCount(20);

  await pageSize.selectOption('all');
  await expect(cards).toHaveCount(total);
});

test('S5. Карточка программы открывает страницу этой программы', async ({ page }) => {
  await page.goto(CATALOG);
  const card = page.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) }).first();
  const title = (await card.getByRole('heading', { level: 3 }).innerText()).trim();
  const href = await card.getAttribute('href');

  await card.click();

  await expect(page).toHaveURL(href);
  await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(title);
});
