# Atlas Journal

Веб-журнал о технологиях, науке и экономике с интерфейсом на русском и английском. В каталоге можно искать и сортировать статьи, переключать карточки и список, читать материалы, оставлять комментарии и оценки, редактировать профиль.


## Локальный запуск

Для проекта используется Node.js 24.

```bash
npm ci --legacy-peer-deps
npm run start:dev
```

Откройте приложение на `http://localhost:3000`. Для просмотра каталога используйте демо-вход `user` / `123`. Данные вымышлены, API работает локально на JSON Server и сохраняет изменения в `json-server/db.json`. При перезапуске API нужно войти снова. Читатель может создать статью и редактировать свои материалы.

`npm run start:dev:vite` запускает приложение через Vite на порту 5173.

## Стек и структура

React, TypeScript, Redux Toolkit, RTK Query, React Router, SCSS Modules и i18next. Код организован по Feature-Sliced Design. В `src` находятся страницы, виджеты, сценарии и общие компоненты, а в `public/locales` — переводы на русский и английский.

## Проверки

| Команда | Назначение |
| --- | --- |
| `npm run build:prod` | Production-сборка Webpack |
| `npm run test:unit -- --runInBand` | Модульные и компонентные тесты Jest |
| `npm run lint:ts` и `npm run lint:scss` | Линтинг исходников |
| `npm run storybook` | Каталог компонентов |
| `npm run test:api` | Проверка сессий, прав доступа и сортировки дат |
| `npm run test:e2e:ci` | Cypress с отдельной временной базой и тестовыми серверами. Для интерактивного запуска используйте `npm run test:e2e` |
| `npm run storybook:build` и `npm run test:ui:ci` | Сравнение скриншотов Storybook через установленный Chrome |

Для работы собранного приложения нужен совместимый API по пути `/api`. Его адрес можно задать при сборке командой `npm run build:prod -- --env apiUrl=АДРЕС_API`.

Локальные визуальные эталоны записаны на Windows. GitHub Actions использует эталоны Windows Server из `.loki/reference-ci`. При расхождениях снимки из CI доступны в артефакте `loki-screenshots`. Для обновления снимков после изменений интерфейса используйте `npm run test:ui:update` с собранным Storybook и установленным Chrome.
