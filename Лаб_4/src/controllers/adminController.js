import { Op } from 'sequelize';
import { Branch, Book, User, Loan, Fine, Review } from '../models/index.js';
import { resources, resourceList } from '../config/resources.js';
import { canAccessResource } from '../middleware/auth.js';
import { toPlainList } from '../utils/helpers.js';

export async function dashboard(req, res, next) {
  try {
    const [
      branches,
      books,
      readers,
      pendingLoans,
      paidTotal,
      recentLoans
    ] = await Promise.all([
      Branch.count(),
      Book.count(),
      User.count({ where: { Role: 'reader' } }),
      Loan.count({ where: { Status: 'pending' } }),
      Fine.sum('Amount', { where: { Status: 'paid' } }),
      Loan.findAll({
        include: [
          { model: User, as: 'User', attributes: ['FullName'] },
          { model: Book, as: 'Book', attributes: ['Title'] }
        ],
        order: [['CreatedAt', 'DESC']],
        limit: 6
      })
    ]);

    const counts = {};
    for (const resource of resourceList) {
      counts[resource.key] = await resource.model.count();
    }

    res.render('admin/dashboard.njk', {
      title: 'Панель керування — BookNest',
      resourceList: resourceList.filter((resource) => canAccessResource(req.user, resource)),
      counts,
      stats: {
        branches,
        books,
        readers,
        pendingLoans,
        paidTotal: paidTotal || 0
      },
      recentLoans: toPlainList(recentLoans)
    });
  } catch (error) {
    next(error);
  }
}

export { resources };
