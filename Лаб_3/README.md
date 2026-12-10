# Лабораторна робота 3. Форми та серверна валідація

BookNest — бібліотечна платформа. Студент: **Кулинич Дмитро Андрійович**, група **КН-2528Б**.

Універсальний CRUD для 8 ресурсів, форми без `required`, перевірки унікальності, зв’язків і перетину видач.

## Стек

Node.js + Express, Sequelize, MySQL/MariaDB (`library`), Nunjucks; Passport.js + bcrypt
(Лаб 4–6), express-session + connect-flash, jsonwebtoken (Лаб 6).

## Сторінки

- публічні: `/`, `/books`, `/branches`, `/loans` (у Лаб 4–6 — після входу);
- керування: `/admin`, `/admin/books`, `/admin/genres`, `/admin/tags`, `/admin/loans`, `/admin/fines`, `/admin/users`, `/admin/branches`, `/admin/reviews`;
- форми: `/admin/<resource>/new`, `/admin/<resource>/:id/edit`.

## Тестові акаунти

| Роль | Email | Пароль |
|---|---|---|
| Адміністратор | `admin@booknest.ua` | `admin123` |
| Бібліотекар філії «Поділ» | `librarian@booknest.ua` | `librarian123` |
| Бібліотекар філії «Центр» | `librarian2@booknest.ua` | `librarian123` |
| Читач | `reader@booknest.ua` | `reader123` |

Акаунти використовуються в лабораторних роботах 4–6; у цій роботі авторизація ще не підключена.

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
