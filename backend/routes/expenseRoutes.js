import express from 'express';
import {
  getExpenses,
  createExpense,
  deleteExpense,
  getExpenseStats,
} from '../controllers/expenseController.js';
import { protect } from '../middleware/auth.js';
import { validateExpense } from '../middleware/validator.js';

const router = express.Router();

router.use(protect);

router.get('/', getExpenses);
router.post('/', validateExpense, createExpense);
router.delete('/:id', deleteExpense);
router.get('/stats', getExpenseStats);

export default router;

