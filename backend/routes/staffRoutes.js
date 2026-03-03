import express from 'express';
import { createStaff, getStaff, updateStaff, deleteStaff } from '../controllers/staffController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('admin'), upload.single('photo'), createStaff);
router.get('/', protect, authorize('admin', 'librarian'), getStaff);
router.put('/:id', protect, authorize('admin'), upload.single('photo'), updateStaff);
router.delete('/:id', protect, authorize('admin'), deleteStaff);

export default router;
