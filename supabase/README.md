# Облачная база «Сходим»

В отдельном учебном проекте Supabase примени миграции из `supabase/migrations/`. Проверь в Table Editor, что в `events` появились три события, а в `site_settings` — заголовок и город.

В Authentication → Users создай два подтверждённых тестовых аккаунта с разными паролями. Для логина `user` используй `visitor@example.com`, для `admin` — `admin@example.com`. Вариант входа с полной почтой тоже поддерживается. Пароли вводит владелец проекта.

В Users открой созданного администратора и скопируй его UUID. В SQL Editor своего учебного проекта подставь этот UUID и выполни запрос. Он назначает роль только выбранному подтверждённому аккаунту. Войди в приложение заново, чтобы получить сессию с новой ролью.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"shodim_role":"admin"}'::jsonb
where id = '<UUID администратора>'::uuid
  and email = 'admin@example.com'
  and email_confirmed_at is not null
returning id;
```

Для Vercel задай `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` в Production и Preview, затем запусти сборку. Приложение использует публичный ключ. При изменении афиши база дополнительно проверяет роль из Supabase Auth. В браузере изменения видны в Network по запросам к `/api/admin/`.
