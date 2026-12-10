import { Op } from 'sequelize';
import { Loan, User, Book, Branch, Fine } from '../../models/index.js';
import { resources } from '../../config/resources.js';
import { normalizeValues, validateValues, hasErrors } from '../../lib/validation.js';
import { toPlain } from '../../utils/helpers.js';
import { parseId, getPagination, sendValidationError } from '../../middleware/apiAuth.js';

const resource = resources.loans;

const loanInclude = [
  { model: User, as: 'User', attributes: ['UserID', 'FullName', 'Email'] },
  {
    model: Book,
    as: 'Book',
    include: [{ model: Branch, as: 'Branch', attributes: ['BranchID', 'Name', 'City'] }]
  },
  { model: Fine, as: 'Fine' }
];

async function librarianBookIds(user) {
  const books = await Book.findAll({
    where: { BranchID: user.BranchID },
    attributes: ['BookID']
  });
  return books.map((item) => item.BookID);
}

async function canAccessLoan(user, loan) {
  if (user.Role === 'admin') return true;
  if (user.Role === 'reader') return loan.UserID === user.UserID;

  if (user.Role === 'librarian') {
    const book = await Book.findByPk(loan.BookID);
    return Boolean(book) && Number(book.BranchID) === Number(user.BranchID);
  }

  return false;
}

function serialize(loan) {
  return toPlain(loan);
}

export async function list(req, res, next) {
  try {
    const where = {};

    if (req.user.Role === 'reader') {
      where.UserID = req.user.UserID;
    } else if (req.user.Role === 'librarian') {
      where.BookID = { [Op.in]: await librarianBookIds(req.user) };
    }

    if (req.query.status && ['pending', 'confirmed', 'cancelled', 'completed'].includes(req.query.status)) {
      where.Status = req.query.status;
    }
    if (req.query.book && Number.isInteger(Number(req.query.book))) {
      where.BookID = Number(req.query.book);
    }
    if (req.query.user && Number.isInteger(Number(req.query.user)) && req.user.Role !== 'reader') {
      where.UserID = Number(req.query.user);
    }
    if (req.query.from || req.query.to) {
      where.LoanDate = {};
      if (req.query.from) where.LoanDate[Op.gte] = new Date(req.query.from);
      if (req.query.to) where.LoanDate[Op.lte] = new Date(req.query.to);
    }

    const { page, limit, offset } = getPagination(req);
    const result = await Loan.findAndCountAll({
      where,
      include: loanInclude,
      order: [['LoanDate', 'DESC']],
      limit,
      offset,
      distinct: true
    });

    return res.json({
      data: result.rows.map(serialize),
      meta: { page, limit, total: result.count, pages: Math.ceil(result.count / limit) || 1 }
    });
  } catch (error) {
    next(error);
  }
}

export async function get(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Некоректний ідентифікатор' });

    const loan = await Loan.findByPk(id, { include: loanInclude });
    if (!loan) return res.status(404).json({ error: 'Видачі не знайдено' });
    if (!(await canAccessLoan(req.user, loan))) {
      return res.status(403).json({ error: 'Недостатньо прав для перегляду цієї видачі' });
    }

    return res.json({ data: serialize(loan) });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const values = normalizeValues(resource.fields, req.body);

    if (req.user.Role === 'reader') {
      values.UserID = req.user.UserID;
      values.Status = 'pending';
    }

    const book = values.BookID ? await Book.findByPk(values.BookID) : null;
    if (!book) {
      return sendValidationError(res, { BookID: 'Обраної книги не існує' });
    }
    if (req.user.Role === 'reader' && book.Status !== 'available') {
      return res.status(409).json({ error: 'Ця книга недоступна для видачі' });
    }
    if (req.user.Role === 'librarian' && Number(book.BranchID) !== Number(req.user.BranchID)) {
      return res.status(403).json({ error: 'Бібліотекар може оформлювати видачу лише для своєї філії' });
    }

    const errors = {
      ...validateValues(resource.fields, values),
      ...(await resource.validate(values, { id: null, mode: 'create', user: req.user }))
    };
    if (hasErrors(errors)) return sendValidationError(res, errors);

    const modelValues = {};
    for (const field of resource.fields) {
      if (Object.prototype.hasOwnProperty.call(Loan.rawAttributes, field.name)) {
        modelValues[field.name] = values[field.name];
      }
    }

    const prepared = await resource.beforeSave(modelValues, values, {
      id: null,
      mode: 'create',
      req,
      user: req.user
    });

    const loan = await Loan.create(prepared);
    const fresh = await Loan.findByPk(loan.LoanID, { include: loanInclude });

    return res.status(201).json({ data: serialize(fresh) });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({ error: 'Порушено цілісність зв’язків' });
    }
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const loan = id ? await Loan.findByPk(id) : null;
    if (!loan) return res.status(404).json({ error: 'Видачі не знайдено' });

    if (req.user.Role === 'reader') {
      return res.status(403).json({ error: 'Читач може лише скасувати власну видачу' });
    }
    if (!(await canAccessLoan(req.user, loan))) {
      return res.status(403).json({ error: 'Недостатньо прав для редагування цієї видачі' });
    }

    const values = normalizeValues(resource.fields, req.body);
    const book = values.BookID ? await Book.findByPk(values.BookID) : null;
    if (book && req.user.Role === 'librarian' && Number(book.BranchID) !== Number(req.user.BranchID)) {
      return res.status(403).json({ error: 'Бібліотекар може працювати лише з книгами своєї філії' });
    }

    const errors = {
      ...validateValues(resource.fields, values),
      ...(await resource.validate(values, { id, mode: 'edit', user: req.user }))
    };
    if (hasErrors(errors)) return sendValidationError(res, errors);

    const modelValues = {};
    for (const field of resource.fields) {
      if (Object.prototype.hasOwnProperty.call(Loan.rawAttributes, field.name)) {
        modelValues[field.name] = values[field.name];
      }
    }

    const prepared = await resource.beforeSave(modelValues, values, {
      id,
      mode: 'edit',
      req,
      user: req.user
    });

    await loan.update(prepared);
    const fresh = await Loan.findByPk(id, { include: loanInclude });

    return res.json({ data: serialize(fresh) });
  } catch (error) {
    next(error);
  }
}

export async function cancel(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const loan = id ? await Loan.findByPk(id) : null;
    if (!loan) return res.status(404).json({ error: 'Видачі не знайдено' });
    if (!(await canAccessLoan(req.user, loan))) {
      return res.status(403).json({ error: 'Недостатньо прав для скасування цієї видачі' });
    }
    if (!['pending', 'confirmed'].includes(loan.Status)) {
      return res.status(409).json({ error: `Видачу зі статусом «${loan.Status}» не можна скасувати` });
    }

    await loan.update({ Status: 'cancelled' });
    const fresh = await Loan.findByPk(id, { include: loanInclude });
    return res.json({ data: serialize(fresh) });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    if (req.user.Role === 'reader') {
      return res.status(403).json({ error: 'Читач не може видаляти видачу; використайте скасування' });
    }

    const id = parseId(req.params.id);
    const loan = id ? await Loan.findByPk(id) : null;
    if (!loan) return res.status(404).json({ error: 'Видачі не знайдено' });
    if (!(await canAccessLoan(req.user, loan))) {
      return res.status(403).json({ error: 'Недостатньо прав для видалення цієї видачі' });
    }

    await loan.destroy();
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}
