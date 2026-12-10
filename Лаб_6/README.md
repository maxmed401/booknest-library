# Лабораторна робота 6. RESTful API

BookNest — бібліотечна платформа. Студент: **Кулинич Дмитро Андрійович**, група **КН-2528Б**.

JWT-авторизація, CRUD, рольовий доступ, пагінація, фільтри, HTTP-статуси, документація `/api`.

## Стек

Node.js + Express, Sequelize, MySQL/MariaDB (`library`), Nunjucks; Passport.js + bcrypt
(Лаб 4–6), express-session + connect-flash, jsonwebtoken (Лаб 6).

## Сторінки

- публічні: `/`, `/books`, `/branches`, `/loans` (у Лаб 4–6 — після входу);
- керування: `/admin`, `/admin/books`, `/admin/genres`, `/admin/tags`, `/admin/loans`, `/admin/fines`, `/admin/users`, `/admin/branches`, `/admin/reviews`;
- форми: `/admin/<resource>/new`, `/admin/<resource>/:id/edit`.

## API

- `GET /api/v1/health`;
- `POST /api/v1/auth/login`, `GET /api/v1/auth/me`;
- `GET/POST/PUT/PATCH/DELETE /api/v1/branches`, `/genres`, `/tags`, `/books`, `/users`, `/loans`, `/fines`, `/reviews`;
- `PATCH /api/v1/loans/:id/cancel`;
- документація: `/api`.

## Тестові акаунти

| Роль | Email | Пароль |
|---|---|---|
| Адміністратор | `admin@booknest.ua` | `admin123` |
| Бібліотекар філії «Поділ» | `librarian@booknest.ua` | `librarian123` |
| Бібліотекар філії «Центр» | `librarian2@booknest.ua` | `librarian123` |
| Читач | `reader@booknest.ua` | `reader123` |

## Запуск

```bash
mysql -u root -e "DROP DATABASE IF EXISTS library; CREATE DATABASE library CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
mysql -u root library < sql.sql
cd src
npm install
npm start
```

Застосунок: `http://localhost:3000`.

Детальніше — у кореневому `README.md`. Журнал перевірки — `test_log.txt`.
