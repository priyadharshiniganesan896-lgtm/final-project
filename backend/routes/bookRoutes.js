import express from 'express';
import { createBook, getBooks, issueBook, getTransactions, returnBook, getDashboardStats, deleteBook, updateTransaction, deleteTransaction, updateBook, getBookById } from '../controllers/bookController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('librarian', 'admin'), createBook);
router.get('/', protect, authorize('librarian', 'admin'), getBooks);
router.get('/transactions', protect, authorize('librarian', 'admin'), getTransactions);
router.get('/stats', protect, authorize('librarian', 'admin'), getDashboardStats);
router.post('/issue', protect, authorize('librarian', 'admin'), issueBook);
router.get('/:id', protect, authorize('librarian', 'admin'), getBookById);
router.put('/:id', protect, authorize('librarian', 'admin'), updateBook);
router.delete('/:id', protect, authorize('librarian', 'admin'), deleteBook);
router.put('/return/:id', protect, authorize('librarian', 'admin'), returnBook);
router.put('/transactions/:id', protect, authorize('librarian', 'admin'), updateTransaction);
router.delete('/transactions/:id', protect, authorize('librarian', 'admin'), deleteTransaction);

export default router;
