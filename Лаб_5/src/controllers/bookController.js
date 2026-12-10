import { Op } from 'sequelize';
import { Branch, Book, Genre, Tag, Review, User } from '../models/index.js';
import { toPlain, toPlainList, averageRating, stars } from '../utils/helpers.js';

export async function index(req, res, next) {
  try {
    const { q, branch, genre, copies } = req.query;
    const where = { Status: 'available' };

    if (q && String(q).trim()) {
      where.Title = { [Op.like]: `%${String(q).trim()}%` };
    }
    if (branch && Number.isInteger(Number(branch))) {
      where.BranchID = Number(branch);
    }
    if (genre && Number.isInteger(Number(genre))) {
      where.GenreID = Number(genre);
    }
    if (copies && Number(copies) > 0) {
      where.Copies = { [Op.gte]: Number(copies) };
    }

    const [books, branches, genres] = await Promise.all([
      Book.findAll({
        where,
        include: [
          { model: Branch, as: 'Branch' },
          { model: Genre, as: 'Genre' },
          { model: Tag, as: 'Tags', through: { attributes: [] } }
        ],
        order: [['PricePerDay', 'ASC']]
      }),
      Branch.findAll({ where: { IsActive: true }, order: [['Name', 'ASC']] }),
      Genre.findAll({ order: [['GenreName', 'ASC']] })
    ]);

    res.render('books/index.njk', {
      title: 'Книги — BookNest',
      books: toPlainList(books),
      branches: toPlainList(branches),
      genres: toPlainList(genres),
      filters: {
        q: q || '',
        branch: branch || '',
        genre: genre || '',
        copies: copies || ''
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function show(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id, {
      include: [
        { model: Branch, as: 'Branch' },
        { model: Genre, as: 'Genre' },
        { model: Tag, as: 'Tags', through: { attributes: [] } },
        {
          model: Review,
          as: 'Reviews',
          include: [{ model: User, as: 'User', attributes: ['UserID', 'FullName'] }],
          separate: true,
          order: [['CreatedAt', 'DESC']]
        }
      ]
    });

    if (!book) {
      return res.status(404).render('errors/404.njk', { title: 'Книгу не знайдено' });
    }

    const plain = toPlain(book);
    const reviews = plain.Reviews || [];

    res.render('books/show.njk', {
      title: `${plain.Title} — BookNest`,
      book: plain,
      reviews,
      rating: averageRating(reviews),
      stars
    });
  } catch (error) {
    next(error);
  }
}
