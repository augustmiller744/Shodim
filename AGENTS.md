# Сходим · правила для Codex

Продукт и границы КТ‑1 описаны в `PRODUCT.md`. Команды выполняй из папки с `package.json`.

## Стек и команды

Node.js 24 LTS, Next.js 16.4.6 (App Router), React 19.2.0, TypeScript 5.9.3, Tailwind CSS 4.3.5. Компонент Button использует Radix Slot 1.2.3. При локальном запуске данные хранятся в SQLite через `node:sqlite`. Версии зависимостей зафиксированы в `package-lock.json`.

- Первая установка — `npm ci`, затем `npm run setup:local` и `npm run db:setup`.
- Локальный сервер — `npm run dev`. В Windows PowerShell можно использовать `npm.cmd` вместо `npm`.
- Типы — `npx next typegen` и `npm run typecheck`. Сборка — `npm run build`.
- Модульные тесты — `npm test`. Браузерные — `npx playwright install chromium`, затем `npm run test:e2e`.

## Работа над фичей

1. Запиши ожидаемое поведение и примеры проверки в `docs/specs/`. До изменения кода перечисли в плане конкретные файлы и команды. Покажи план студенту.
2. После согласования внеси изменения, запусти проверки, запиши решение и рассмотренную альтернативу в `DECISIONS.md`.
3. Покажи студенту diff. Коммит делает студент после просмотра. Одна фича — один коммит вместе со спецификацией, планом и решением. Заголовок начинается с `feat:`, `fix:`, `refactor:` или `docs:`, в описании отдельной строкой укажи «Зачем: …».
4. Откат кода выполняй через `git revert`. Сохрани в сообщении строку `This reverts commit …` и опиши наблюдаемую поломку.

## Ограничения агента

Самостоятельно агент читает код и миграции, готовит diff, пишет тесты, проверяет сборку и проводит аудит Git с маскированием находок. Для тестов использует изолированные временные данные.

- Применение миграции к общей базе требует одобрения студента после просмотра изменений. Перед применением проверить совместимость на отдельной базе.
- Для изменения политик RLS, GRANT и назначения ролей требуется явное одобрение. Перед изменением указать таблицу, роль и затронутую операцию.
- Удалять записи общей базы можно только после согласования конкретных записей. Для демонстрации использовать созданное для неё событие.
- При работе через Supabase MCP обращаться к метаданным схемы, ограничениям и политикам. В модель запрещено передавать строки пользовательских таблиц, настоящие файлы окружения, пароли, JWT, ключи и заголовки авторизации. В отчёте оставлять код ответа, число строк и обозначения учебных аккаунтов.

- Добавление зависимости в `package.json` и `package-lock.json` требует одобрения студента.
- Изменение схемы сопровождай миграцией и проверкой обновления существующей базы.
- Не включай в коммиты реальные файлы окружения, пароли и токены. Образец переменных хранится в `.env.example`.
- На афише и в карточке показывай минимальную цену из поля `price` записи события. Запрещено подставлять стоимость конкретного спектакля числом в JSX. После изменения цены в админке оба экрана должны показывать новое значение.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
