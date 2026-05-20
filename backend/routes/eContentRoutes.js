import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { 
  createEContent, 
  getEContents, 
  updateEContent, 
  deleteEContent 
} from '../controllers/eContentController.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'faculty', 'hod'), createEContent);
router.get('/', protect, authorize('admin', 'faculty', 'hod', 'student'), getEContents);
router.put('/:id', protect, authorize('admin', 'faculty', 'hod'), updateEContent);
router.delete('/:id', protect, authorize('admin', 'faculty', 'hod'), deleteEContent);

export default router;
