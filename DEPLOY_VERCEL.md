# Розгортання BookNest

Для розгортання використовується каталог **`Лаб_6/src`** (там лежать `app.js`,
`api/index.js` і `vercel.json`). Застосунок працює з MySQL/MariaDB; локально
використовується база `library` на `127.0.0.1:3306`.

## 1. Підготувати базу даних

Створіть базу й виконайте схему:

```bash
mysql -u root -e "CREATE DATABASE library CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
mysql -u root library < Лаб_6/sql.sql
```

Скрипт містить `DROP TABLE`, тому запускайте його лише для нової або тестової бази.

## 2. Налаштувати змінні середовища

Скопіюйте `src/.env.example` у `src/.env` і заповніть:

| Змінна | Значення |
|---|---|
| `DB_NAME` | `library` |
| `DB_USER` | користувач MySQL |
| `DB_PASSWORD` | пароль MySQL |
| `DB_HOST` | хост бази |
| `DB_PORT` | `3306` |
| `PORT` | `3000` |
| `SESSION_SECRET` | довгий випадковий рядок |
| `JWT_SECRET` | довгий випадковий рядок |
| `JWT_EXPIRES_IN` | `8h` |

Для хмарної бази можна замість `DB_*` задати повний `DATABASE_URL`
(`mysql://user:password@host:3306/library`).

## 3. Запустити локально

```bash
cd Лаб_6/src
npm install
npm start
```

Перевірка:

- головна: `http://localhost:3000/`;
- вхід: `http://localhost:3000/login`;
- API: `http://localhost:3000/api/v1/health`;
- документація API: `http://localhost:3000/api`.

## 4. Розгортання на хостингу

Застосунок можна розмістити на будь-якому Node.js-хостингу (Railway, Render,
Fly.io, VPS) з доступною MySQL/MariaDB. Порядок дій:

1. Створити базу MySQL і виконати `Лаб_6/sql.sql`.
2. Задати змінні середовища з таблиці вище.
3. Встановити залежності та запустити `node app.js` (або `npm start`).
4. За потреби налаштувати реверс-проксі на порт застосунку.

Для serverless-платформ (Vercel) файл `api/index.js` експортує Express-застосунок,
а `vercel.json` включає шаблони й статичні файли. Врахуйте, що сесії в Лаб 6
зберігаються в пам’яті процесу: для стабільної роботи на кількох інстансах
підключіть зовнішнє сховище сесій.

## 5. Тестові акаунти

| Роль | Email | Пароль |
|---|---|---|
| Адміністратор | `admin@booknest.ua` | `admin123` |
| Бібліотекар | `librarian@booknest.ua` | `librarian123` |
| Читач | `reader@booknest.ua` | `reader123` |

## 6. Після деплою

Перевірте `/`, `/login`, `/api` і `/api/v1/health`. Якщо сторінки відкриваються,
але дані не завантажуються, перевірте змінні `DB_*`/`DATABASE_URL` та журнал сервера.
