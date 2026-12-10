# Лабораторна робота 2. Контролери та представлення

BookNest — бібліотечна платформа. Студент: **Кулинич Дмитро Андрійович**, група **КН-2528Б**.

Nunjucks-макети, головна сторінка, каталог книг із фільтрами, сторінки філій і книг, список видач.

## Стек

Node.js + Express, Sequelize, MySQL/MariaDB (`library`), Nunjucks; Passport.js + bcrypt
(Лаб 4–6), express-session + connect-flash, jsonwebtoken (Лаб 6).

## Сторінки

- `/` — головна;
- `/books`, `/books/:id` — каталог і картка книги;
- `/branches`, `/branches/:id` — філії;
- `/loans` — видачі.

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
