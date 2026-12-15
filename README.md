# Тесты сайта ВШЭ (Playwright)

**Студент:** Кожевников


## Команда запуска
npx playwright test tests/university.spec.ts

## Что покрыто
- SC-01: Поддержка абитуриентов (AbitsupportPage)
- SC-02: Главная страница и новости (HomePage)
- SC-03: Поиск с параметризацией (3 набора данных) (SearchResultsPage)
- SC-06: Футер и соцсети (HomePage)
- SC-07: Страница "О университете"
- SC-08: Навигационное меню (HomePage)

## Что НЕ автоматизировано
- Форма обратной связи (CAPTCHA)
- Личный кабинет (нужна авторизация)
- Видео контент (нестабильно)

## Page Objects
- AbitsupportPage: заголовок, email, goto()
- HomePage: заголовок новостей, goto()
- SearchResultsPage: поиск по запросу, goto(query)
