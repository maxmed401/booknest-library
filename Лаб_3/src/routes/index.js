import { Router } from 'express';
import * as homeController from '../controllers/homeController.js';
import * as branchController from '../controllers/branchController.js';
import * as bookController from '../controllers/bookController.js';
import * as loanController from '../controllers/loanController.js';
import adminRouter from './admin.js';

const router = Router();

router.get('/', homeController.index);
router.use('/admin', adminRouter);

router.get('/branches', branchController.index);
router.get('/branches/:id', branchController.show);

router.get('/books', bookController.index);
router.get('/books/:id', bookController.show);

router.get('/loans', loanController.index);

export default router;
