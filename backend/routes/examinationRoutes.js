import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { 
  createExamination, 
  getExaminations, 
  updateExamination, 
  deleteExamination 
} from '../controllers/examinationController.js';

const router = express.Router();

router.post('/', protect, authorize('admin'), createExamination);
router.get('/', protect, authorize('admin', 'faculty', 'hod', 'student'), getExaminations);
router.put('/:id', protect, authorize('admin'), updateExamination);
router.delete('/:id', protect, authorize('admin'), deleteExamination);

export default router;
