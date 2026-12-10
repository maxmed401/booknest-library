import { Op } from 'sequelize';
import { Review, User, Book } from '../../models/index.js';
import { toPlain } from '../../utils/helpers.js';
import { parseId, getPagination, sendValidationError } from '../../middleware/apiAuth.js';

const reviewInclude = [
  { model: User, as: 'User', attributes: ['UserID', 'FullName'] },
  { model: Book, as: 'Book', attributes: ['BookID', 'Title'] }
];

function validateReview(body) {
  const errors = {};
  const rating = Number(body.Rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.Rating = 'Оцінка має бути цілим числом від 1 до 5';
  }
  if (!Number.isInteger(Number(body.BookID))) {
    errors.BookID = 'BookID є обов’язковим';
  }
  if (body.Comment && String(body.Comment).length > 1000) {
    errors.Comment = 'Коментар не може перевищувати 1000 символів';
  }
  return errors;
}

export async function list(req, res, next) {
  try {
    const where = {};
    if (req.query.book && Number.isInteger(Number(req.query.book))) {
      where.BookID = Number(req.query.book);
    }
    if (req.query.user && Number.isInteger(Number(req.query.user))) {
      where.UserID = Number(req.query.user);
    }

    const { page, limit, offset } = getPagination(req);
    const result = await Review.findAndCountAll({
      where,
      include: reviewInclude,
      order: [['CreatedAt', 'DESC']],
      limit,
      offset,
      distinct: true
    });

    return res.json({
      data: result.rows.map(toPlain),
      meta: { page, limit, total: result.count, pages: Math.ceil(result.count / limit) || 1 }
    });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const bookId = Number(req.body.BookID);
    const book = Number.isInteger(bookId) ? await Book.findByPk(bookId) : null;
    if (!book) return sendValidationError(res, { BookID: 'Книги не існує' });

    const errors = validateReview(req.body);
    if (Object.keys(errors).length) return sendValidationError(res, errors);

    const userId = req.user.Role === 'admin' && req.body.UserID
      ? Number(req.body.UserID)
      : req.user.UserID;

    const existing = await Review.findOne({ where: { UserID: userId, BookID: bookId } });
    if (existing) {
      return res.status(409).json({ error: 'Ви вже залишили рецензію про цю книгу' });
    }

    const review = await Review.create({
      UserID: userId,
      BookID: bookId,
      Rating: Number(req.body.Rating),
      Comment: req.body.Comment ? String(req.body.Comment).trim() : null
    });

    const fresh = await Review.findByPk(review.ReviewID, { include: reviewInclude });
    return res.status(201).json({ data: toPlain(fresh) });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Рецензія для цієї книги вже існує' });
    }
    next(error);
  }
}

function canManage(user, review) {
  return user.Role === 'admin' || review.UserID === user.UserID;
}

export async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const review = id ? await Review.findByPk(id) : null;
    if (!review) return res.status(404).json({ error: 'Рецензію не знайдено' });
    if (!canManage(req.user, review)) {
      return res.status(403).json({ error: 'Можна редагувати лише власну рецензію' });
    }

    const errors = {};
    if (req.body.Rating !== undefined) {
      const rating = Number(req.body.Rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        errors.Rating = 'Оцінка має бути цілим числом від 1 до 5';
      }
    }
    if (req.body.Comment && String(req.body.Comment).length > 1000) {
      errors.Comment = 'Коментар не може перевищувати 1000 символів';
    }
    if (Object.keys(errors).length) return sendValidationError(res, errors);

    await review.update({
      ...(req.body.Rating !== undefined ? { Rating: Number(req.body.Rating) } : {}),
      ...(req.body.Comment !== undefined ? { Comment: req.body.Comment ? String(req.body.Comment).trim() : null } : {})
    });

    const fresh = await Review.findByPk(id, { include: reviewInclude });
    return res.json({ data: toPlain(fresh) });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const review = id ? await Review.findByPk(id) : null;
    if (!review) return res.status(404).json({ error: 'Рецензію не знайдено' });
    if (!canManage(req.user, review)) {
      return res.status(403).json({ error: 'Можна видаляти лише власну рецензію' });
    }

    await review.destroy();
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}
