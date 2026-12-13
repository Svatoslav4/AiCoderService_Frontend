# AiCoderService — Frontend

React + Vite + TypeScript + Tailwind CSS фронтенд для AI code review GitHub Pull Request'ів (Google Gemini).

## Запуск

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production-збірка в dist/
```

## Сторінки

| Шлях | Екран |
|---|---|
| `/` | Лендінг + "Continue with GitHub" |
| `/dashboard` | Статистика, останні рев'ю, графік якості |
| `/repositories` | Список репозиторіїв з пошуком |
| `/repositories/:repo/pulls`, `/pulls` | Відкриті PR → кнопка Review |
| `/reviews/:id` | Результат AI-рев'ю (оцінка, summary, issues) |
| `/history` | Історія рев'ю з фільтром 7d/30d/90d/All |
| `/settings` | GitHub-інтеграція та вибір моделі Gemini |

## Інтеграція з бекендом

Усі сторінки працюють з реальним API (`src/data/api.ts`), мок-даних більше немає.

- Логін: `Continue with GitHub` → `/api/auth/github` → GitHub → бекенд редіректить на `/auth/callback#accessToken=…&refreshToken=…`.
- Токени лежать у `localStorage`, access оновлюється автоматично через `POST /api/auth/refresh` при 401.
- Захищені сторінки (`Layout`) пускають лише залогіненого користувача (`GET /api/users/me`).
- Якщо GitHub App не встановлено — показується кнопка встановлення (потрібен `GITHUB_APP_SLUG` у `.env` бекенду).
- `vite.config.ts` проксіює `/api` → `http://localhost:3000`. Інший URL — через `VITE_API_URL` (див. `.env.example`).

## Запуск усього стеку

```bash
# бекенд (Postgres на localhost:5432)
cd ../AiCoderService_Backend && pnpm install && pnpm prisma migrate deploy && pnpm start:dev
# фронт
cd ../aicoder-frontend && pnpm install && pnpm dev   # http://localhost:5173
```
