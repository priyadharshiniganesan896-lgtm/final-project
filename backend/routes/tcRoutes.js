import express from 'express';
import { generateTC, getTCIssuedStudents, getTCById, printTC, deleteTC } from '../controllers/tcController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'faculty'), generateTC);
router.get('/', protect, authorize('admin', 'faculty'), getTCIssuedStudents);
router.get('/:id', protect, authorize('admin', 'faculty'), getTCById);
router.get('/:id/print', protect, authorize('admin', 'faculty'), printTC);
router.delete('/:id', protect, authorize('admin'), deleteTC);

export default router;
