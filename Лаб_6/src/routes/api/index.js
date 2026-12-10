import { Router } from 'express';
import { Op } from 'sequelize';
import { resources } from '../../config/resources.js';
import { Loan, Book } from '../../models/index.js';
import { authenticateApi, optionalApiAuth } from '../../middleware/apiAuth.js';
import { createResourceApi } from '../../controllers/api/resourceApiController.js';
import * as authApi from '../../controllers/api/authApiController.js';
import * as loanApi from '../../controllers/api/loanApiController.js';
import * as reviewApi from '../../controllers/api/reviewApiController.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'BookNest API',
    version: '1.0.0',
    time: new Date().toISOString()
  });
});

/* Авторизація */
router.post('/auth/login', authApi.login);
router.get('/auth/me', authenticateApi, authApi.me);

/* Довідники та книга */
const branchesApi = createResourceApi(resources.branches, {
  publicRead: true,
  publicWhere: { IsActive: true },
  publicVisible: (item) => item.IsActive === true,
  writeRoles: ['admin']
});

const genresApi = createResourceApi(resources.genres, {
  publicRead: true,
  writeRoles: ['admin']
});

const tagsApi = createResourceApi(resources.tags, {
  publicRead: true,
  writeRoles: ['admin']
});

const booksApi = createResourceApi(resources.books, {
  publicRead: true,
  publicWhere: { Status: 'available' },
  publicVisible: (item) => item.Status === 'available',
  writeRoles: ['admin', 'librarian']
});

for (const [path, controller] of [
  ['branches', branchesApi],
  ['genres', genresApi],
  ['tags', tagsApi],
  ['books', booksApi]
]) {
  router.get(`/${path}`, optionalApiAuth, controller.list);
  router.get(`/${path}/:id`, optionalApiAuth, controller.get);
  router.post(`/${path}`, authenticateApi, controller.create);
  router.put(`/${path}/:id`, authenticateApi, controller.update);
  router.patch(`/${path}/:id`, authenticateApi, controller.update);
  router.delete(`/${path}/:id`, authenticateApi, controller.remove);
}

/* Користувачі — лише адміністратор */
const usersApi = createResourceApi(resources.users, {
  publicRead: false,
  readRoles: ['admin'],
  writeRoles: ['admin']
});

router.get('/users', authenticateApi, usersApi.list);
router.get('/users/:id', authenticateApi, usersApi.get);
router.post('/users', authenticateApi, usersApi.create);
router.put('/users/:id', authenticateApi, usersApi.update);
router.patch('/users/:id', authenticateApi, usersApi.update);
router.delete('/users/:id', authenticateApi, usersApi.remove);

/* Штрафи — адміністратор і бібліотекар своєї філії */
async function fineScope(user) {
  if (user.Role !== 'librarian') return {};
  const books = await Book.findAll({
    where: { BranchID: user.BranchID },
    attributes: ['BookID']
  });
  const loans = await Loan.findAll({
    where: { BookID: { [Op.in]: books.map((item) => item.BookID) } },
    attributes: ['LoanID']
  });
  return { LoanID: { [Op.in]: loans.map((item) => item.LoanID) } };
}

async function canReadFine(user, fine) {
  if (user.Role === 'admin') return true;
  const loan = await Loan.findByPk(fine.LoanID);
  if (!loan) return false;
  const book = await Book.findByPk(loan.BookID);
  return Boolean(book) && Number(book.BranchID) === Number(user.BranchID);
}

const finesApi = createResourceApi(resources.fines, {
  publicRead: false,
  readRoles: ['admin', 'librarian'],
  writeRoles: ['admin'],
  scopeWhere: fineScope,
  canRead: canReadFine
});

router.get('/fines', authenticateApi, finesApi.list);
router.get('/fines/:id', authenticateApi, finesApi.get);
router.post('/fines', authenticateApi, finesApi.create);
router.put('/fines/:id', authenticateApi, finesApi.update);
router.patch('/fines/:id', authenticateApi, finesApi.update);
router.delete('/fines/:id', authenticateApi, finesApi.remove);

/* Видачі */
router.get('/loans', authenticateApi, loanApi.list);
router.get('/loans/:id', authenticateApi, loanApi.get);
router.post('/loans', authenticateApi, loanApi.create);
router.put('/loans/:id', authenticateApi, loanApi.update);
router.patch('/loans/:id/cancel', authenticateApi, loanApi.cancel);
router.delete('/loans/:id', authenticateApi, loanApi.remove);

/* Рецензії */
router.get('/reviews', optionalApiAuth, reviewApi.list);
router.post('/reviews', authenticateApi, reviewApi.create);
router.put('/reviews/:id', authenticateApi, reviewApi.update);
router.patch('/reviews/:id', authenticateApi, reviewApi.update);
router.delete('/reviews/:id', authenticateApi, reviewApi.remove);

export default router;
