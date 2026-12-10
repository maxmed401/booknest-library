import express from 'express';
import { sequelize, Book, Branch, Genre, Tag } from './models/index.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/favicon.ico', (req, res) => res.status(204).end());

/*
 * Демонстраційний JSON-доступ до моделі даних.
 * Повноцінний REST API з'явиться в лабораторній роботі 6.
 */
app.get('/api/books', async (req, res) => {
  try {
    const books = await Book.findAll({
      include: [
        { model: Branch, as: 'Branch' },
        { model: Genre, as: 'Genre' },
        { model: Tag, as: 'Tags', through: { attributes: [] } }
      ],
      order: [['BookID', 'ASC']]
    });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/branches', async (req, res) => {
  try {
    const branches = await Branch.findAll({
      include: [{ model: Book, as: 'Books' }],
      order: [['BranchID', 'ASC']]
    });
    res.json(branches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/', async (req, res, next) => {
  try {
    const books = await Book.findAll({
      include: [
        { model: Branch, as: 'Branch' },
        { model: Genre, as: 'Genre' }
      ],
      order: [['BookID', 'ASC']]
    });

    const statusLabels = {
      available: 'Доступна',
      maintenance: 'На реставрації',
      hidden: 'Прихована'
    };

    const rows = books
      .map(
        (w) => `
          <tr>
            <td>${w.BookID}</td>
            <td>${w.Title}</td>
            <td>${w.Genre ? w.Genre.GenreName : '—'}</td>
            <td>${w.Branch ? w.Branch.Name : '—'}</td>
            <td>${w.Copies}</td>
            <td>${Number(w.PricePerDay).toFixed(2)} грн/день</td>
            <td>${statusLabels[w.Status] || w.Status}</td>
          </tr>`
      )
      .join('');

    res.send(`
      <!DOCTYPE html>
      <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>BookNest — книги</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; color: #1f2933; }
          h1 { margin-bottom: 4px; }
          p.subtitle { color: #616e7c; margin-top: 0; }
          table { border-collapse: collapse; width: 100%; margin-top: 24px; }
          th, td { border: 1px solid #cbd2d9; padding: 10px 12px; text-align: left; }
          th { background: #f0f4f8; }
          tr:nth-child(even) td { background: #fafcfe; }
        </style>
      </head>
      <body>
        <h1>BookNest</h1>
        <p class="subtitle">Бібліотека BookNest — фонд книг</p>
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Книга</th><th>Жанр</th><th>Філія</th>
              <th>Примірників</th><th>Ціна/день</th><th>Статус</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
      </html>
    `);
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => res.status(404).json({ error: 'Ресурс не знайдено' }));

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Внутрішня помилка сервера' });
});

app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    console.log('Сервер успішно запущено');
    console.log('Адреса: http://localhost:' + PORT);
  } catch (error) {
    console.error('Помилка підключення до БД:', error.message);
  }
});
