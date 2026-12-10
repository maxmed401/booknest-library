import { Op } from 'sequelize';
import { Branch, Book, Genre, Tag, Review } from '../models/index.js';
import { toPlain, toPlainList } from '../utils/helpers.js';

export async function index(req, res, next) {
  try {
    const [branches, books, availableCount, reviewCount] = await Promise.all([
      Branch.findAll({ where: { IsActive: true }, order: [['BranchID', 'ASC']] }),
      Book.findAll({
        where: { Status: 'available' },
        include: [
          { model: Branch, as: 'Branch' },
          { model: Genre, as: 'Genre' },
          { model: Tag, as: 'Tags', through: { attributes: [] } }
        ],
        order: [['PricePerDay', 'ASC']],
        limit: 3
      }),
      Book.count({ where: { Status: 'available' } }),
      Review.count()
    ]);

    res.render('home.njk', {
      title: 'BookNest — видача книг',
      branches: toPlainList(branches),
      featured: toPlainList(books),
      stats: {
        branches: branches.length,
        available: availableCount,
        reviews: reviewCount
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function dashboard(req, res, next) {
  try {
    const [branches, available, pending, readers] = await Promise.all([
      Branch.count(),
      Book.count({ where: { Status: 'available' } }),
      Book.count({ where: { Status: 'maintenance' } }),
      Review.count()
    ]);

    res.render('home.njk', {
      title: 'BookNest — видача книг',
      stats: { branches, available, pending, readers },
      branches: [],
      featured: []
    });
  } catch (error) {
    next(error);
  }
}
