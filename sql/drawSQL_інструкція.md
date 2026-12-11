# ER-діаграма для drawSQL

drawSQL будує діаграму з SQL-дампу. Для нього підготовлено окремі файли без
зайвих команд (`CREATE DATABASE`, `USE`, дані), які імпортуються без помилок.

## Файли

| Файл | Призначення |
|---|---|
| `BookNest_schema_drawsql.sql` | структура БД BookNest, 9 таблиць — **для drawSQL** |
| `Бібліотека_каталог_drawsql.sql` | схема за темою «Бібліотека — каталог» (8 таблиць, M:N автори/жанри) — **для drawSQL** |
| `BookNest_full.sql` | повний дамп із даними — для phpMyAdmin/MySQL |
| `PHP_library_schema_drawsql.sql` | схема PHP-проєкту «Бібліотека», 6 таблиць — для drawSQL |

## Як імпортувати

1. Відкрити https://drawsql.app і увійти в акаунт.
2. **New diagram** → **Import** → вибрати **MySQL**.
3. Вставити вміст `BookNest_schema_drawsql.sql` у поле імпорту → **Import**.
4. Розставити таблиці, увімкнути показ зв'язків (Foreign keys).
5. **Export** → PNG / PDF / SVG для звіту.

> У безкоштовному плані є обмеження на кількість діаграм, тому для обох
> проєктів краще робити окремі діаграми послідовно.

## Зв'язки в схемі

- `branches 1 → N books`, `branches 1 → N users`
- `genres 1 → N books`
- `books N ↔ N tags` через `book_tags`
- `books 1 → N loans`, `users 1 → N loans`
- `loans 1 → N fines`
- `books 1 → N reviews`, `users 1 → N reviews`

## Mermaid-версія (для GitHub)

```mermaid
erDiagram
    branches ||--o{ books : "фонд філії"
    branches ||--o{ users : "працівники/читачі"
    genres ||--o{ books : "жанр"
    books ||--o{ book_tags : ""
    tags ||--o{ book_tags : ""
    books ||--o{ loans : "видається"
    users ||--o{ loans : "бере книгу"
    loans ||--o{ fines : "штраф"
    books ||--o{ reviews : "рецензії"
    users ||--o{ reviews : "пише"
```
