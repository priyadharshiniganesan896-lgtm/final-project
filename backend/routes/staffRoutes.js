import express from 'express';
import { createStaff, getStaff, getStaffById, updateStaff, deleteStaff } from '../controllers/staffController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('admin'), upload.single('photo'), createStaff);
router.get('/', protect, authorize('admin', 'librarian', 'faculty', 'hod'), getStaff);
router.get('/:id', protect, authorize('admin', 'librarian'), getStaffById);
router.put('/:id', protect, authorize('admin'), upload.single('photo'), updateStaff);
router.delete('/:id', protect, authorize('admin'), deleteStaff);

export default router;
