# Lumière Cinema

Веб-приложение и REST API для кинотеатра с афишей фильмов, выбором мест на схеме залов, личным кабинетом зрителя, отзывами, интеграцией с TMDB и панелью администратора.

## Стек

- Frontend: React 19, Vite, Tailwind CSS v4, Motion, Lucide React
- Backend: Node.js, Express, JavaScript (ESM), class-validator, class-transformer, JWT, Swagger UI
- Databases: PostgreSQL (Prisma ORM) и MongoDB (Mongoose для логирования ошибок)

## Локальный запуск

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Создайте файл `.env` на основе `.env.example` и укажите переменные окружения:
   - `DATABASE_URL` — строка подключения к PostgreSQL
   - `MONGODB_URI` — строка подключения к MongoDB (например, `mongodb://localhost:27017/lumiere_logs`)
   - `TMDB_READ_TOKEN` — серверный Read Access Token для TMDB API (опционально)
   - `JWT_SECRET` — секрет для подписи JWT-токенов (рекомендуется задать в продакшене)
   - `ADMIN_PASSCODE` — пароль для быстрого входа администратора через интерфейс (минимум 6 символов; при отсутствии используется `SEED_ADMIN_PASSWORD` или первоначальная настройка в окне входа)
   - `SEED_ADMIN_PASSWORD` — пароль для администратора `admin@lumiere.ru` при запуске `npm run db:seed` (минимум 6 символов)
   - `SEED_USER_PASSWORD` — пароль для остальных тестовых пользователей (`manager@lumiere.ru`, `customer@lumiere.ru`; опционально, по умолчанию совпадает с `SEED_ADMIN_PASSWORD`)

3. Запустите PostgreSQL и MongoDB (например, через Docker Compose):
   ```bash
   docker compose up -d
   ```

4. Примените миграции PostgreSQL и заполните базу начальными данными:
   ```bash
   npx prisma migrate dev
   npm run db:seed
   ```

5. Запустите приложение в режиме разработки:
   ```bash
   npm run dev
   ```

## Сборка и продакшен-запуск

```bash
npm run build
NODE_ENV=production npm start
```

## Документация API

После запуска сервера интерактивная спецификация OpenAPI (Swagger UI) доступна по адресу:

- `http://localhost:3000/api-docs`
- `http://localhost:3000/api-docs.json`

## Unit-тесты

Тесты написаны на встроенном модуле `node:test` и покрывают оформление/оплату/отмену бронирований, просмотр справочной информации (фильмы, жанры, залы, расписание и доступность мест), отзывы, валидацию DTO и проверку состояния сервиса (включая ошибочные сценарии).

```bash
npm test
```
