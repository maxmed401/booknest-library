import { Branch, Book, Genre, Tag } from '../models/index.js';
import { toPlain, toPlainList } from '../utils/helpers.js';

export async function index(req, res, next) {
  try {
    const branches = toPlainList(
      await Branch.findAll({ where: { IsActive: true }, order: [['BranchID', 'ASC']] })
    );
    const books = toPlainList(
      await Book.findAll({
        where: { Status: 'available' },
        attributes: ['BookID', 'BranchID', 'Copies', 'PricePerDay']
      })
    );

    for (const branch of branches) {
      const own = books.filter((w) => w.BranchID === branch.BranchID);
      branch.BookCount = own.length;
      branch.MinPrice = own.length ? Math.min(...own.map((w) => Number(w.PricePerDay))) : 0;
    }

    res.render('branches/index.njk', {
      title: 'Філії — BookNest',
      branches
    });
  } catch (error) {
    next(error);
  }
}

export async function show(req, res, next) {
  try {
    const branch = await Branch.findByPk(req.params.id);
    if (!branch) {
      return res.status(404).render('errors/404.njk', { title: 'Філію не знайдено' });
    }

    const books = await Book.findAll({
      where: { BranchID: branch.BranchID, Status: 'available' },
      include: [
        { model: Genre, as: 'Genre' },
        { model: Tag, as: 'Tags', through: { attributes: [] } }
      ],
      order: [['PricePerDay', 'ASC']]
    });

    res.render('branches/show.njk', {
      title: `${branch.Name} — BookNest`,
      branch: toPlain(branch),
      books: toPlainList(books)
    });
  } catch (error) {
    next(error);
  }
}
