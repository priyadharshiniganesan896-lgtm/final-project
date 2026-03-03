import express from 'express';
import { createBook, getBooks, issueBook, getTransactions, returnBook, getDashboardStats, deleteBook, updateTransaction, deleteTransaction } from '../controllers/bookController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('librarian'), createBook);
router.get('/', protect, authorize('librarian'), getBooks);
router.post('/issue', protect, authorize('librarian'), issueBook);
router.get('/transactions', protect, authorize('librarian'), getTransactions);
router.put('/return/:id', protect, authorize('librarian'), returnBook);
router.put('/transactions/:id', protect, authorize('librarian'), updateTransaction);
router.delete('/transactions/:id', protect, authorize('librarian'), deleteTransaction);
router.get('/stats', protect, authorize('librarian'), getDashboardStats);
router.delete('/:id', protect, authorize('librarian'), deleteBook);

export default router;
