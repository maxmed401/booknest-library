# Лабораторна робота 1. Модель даних

BookNest — бібліотечна платформа. Студент: **Кулинич Дмитро Андрійович**, група **КН-2528Б**.

SQL-схема MySQL, моделі Sequelize, асоціації, тестові дані. Головна сторінка з таблицею фонду та JSON-маршрути `/api/books`, `/api/branches`.

## Стек

Node.js + Express, Sequelize, MySQL/MariaDB (`library`), Nunjucks; Passport.js + bcrypt
(Лаб 4–6), express-session + connect-flash, jsonwebtoken (Лаб 6).

## Маршрути

- `GET /` — таблиця книг;
- `GET /api/books` — книги з філією, жанром і тегами;
- `GET /api/branches` — філії з книгами.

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
