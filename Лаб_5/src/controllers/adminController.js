import { Op } from 'sequelize';
import { Branch, Book, User, Loan, Fine } from '../models/index.js';
import { resources, resourceList } from '../config/resources.js';
import { canAccessResource } from '../middleware/auth.js';
import { toPlainList } from '../utils/helpers.js';

export async function dashboard(req, res, next) {
  try {
    const isLibrarian = req.user.Role === 'librarian';
    const bookWhere = isLibrarian ? { BranchID: req.user.BranchID } : {};

    const ownBooks = isLibrarian
      ? await Book.findAll({ where: bookWhere, attributes: ['BookID'] })
      : [];
    const ownBookIds = ownBooks.map((item) => item.BookID);
    const loanWhere = isLibrarian ? { BookID: { [Op.in]: ownBookIds } } : {};

    const [branches, books, readers, pendingLoans, paidFines, recentLoans] = await Promise.all([
      isLibrarian ? Promise.resolve(req.user.BranchID ? 1 : 0) : Branch.count(),
      Book.count({ where: bookWhere }),
      User.count({ where: { Role: 'reader' } }),
      Loan.count({ where: { ...loanWhere, Status: 'pending' } }),
      Fine.findAll({
        where: { Status: 'paid' },
        include: [{ model: Loan, as: 'Loan', where: loanWhere, attributes: ['LoanID'] }]
      }),
      Loan.findAll({
        where: loanWhere,
        include: [
          { model: User, as: 'User', attributes: ['FullName'] },
          { model: Book, as: 'Book', attributes: ['Title'] }
        ],
        order: [['CreatedAt', 'DESC']],
        limit: 6
      })
    ]);

    const paidTotal = paidFines.reduce((sum, fine) => sum + Number(fine.Amount), 0);

    const counts = {};
    for (const resource of resourceList) {
      if (!canAccessResource(req.user, resource)) {
        counts[resource.key] = 0;
        continue;
      }
      const where = resource.scopeWhere ? await resource.scopeWhere(req.user) : {};
      counts[resource.key] = await resource.model.count({ where });
    }

    res.render('admin/dashboard.njk', {
      title: 'Панель керування — BookNest',
      resourceList: resourceList.filter((resource) => canAccessResource(req.user, resource)),
      counts,
      isLibrarian,
      librarianBranch: req.user.LibrarianBranch || null,
      stats: {
        branches,
        books,
        readers,
        pendingLoans,
        paidTotal
      },
      recentLoans: toPlainList(recentLoans)
    });
  } catch (error) {
    next(error);
  }
}

export { resources };
