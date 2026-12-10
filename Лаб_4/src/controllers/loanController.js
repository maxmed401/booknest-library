import { Loan, User, Book, Branch, Fine } from '../models/index.js';
import { toPlainList } from '../utils/helpers.js';

export async function index(req, res, next) {
  try {
    const status = req.query.status;
    const where = {};

    if (req.user.Role === 'reader') {
      where.UserID = req.user.UserID;
    }
    if (['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      where.Status = status;
    }

    const loans = await Loan.findAll({
      where,
      include: [
        { model: User, as: 'User', attributes: ['UserID', 'FullName', 'Email'] },
        {
          model: Book,
          as: 'Book',
          include: [{ model: Branch, as: 'Branch', attributes: ['BranchID', 'Name', 'City'] }]
        },
        { model: Fine, as: 'Fine', attributes: ['FineID', 'Status', 'Method'] }
      ],
      order: [['LoanDate', 'DESC']],
      limit: 100
    });

    res.render('loans/index.njk', {
      title: 'Видачі — BookNest',
      loans: toPlainList(loans),
      status: status || ''
    });
  } catch (error) {
    next(error);
  }
}
