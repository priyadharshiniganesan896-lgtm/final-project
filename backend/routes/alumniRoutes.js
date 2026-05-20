import express from 'express';
import { registerAlumni, getAlumni, getAllAlumni, getAlumniCount, verifyAlumni, deleteAlumni } from '../controllers/alumniController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', registerAlumni);
router.get('/', getAlumni);
router.get('/all', protect, authorize('admin'), getAllAlumni);
router.get('/count', getAlumniCount);
router.put('/:id/verify', protect, authorize('admin'), verifyAlumni);
router.delete('/:id', protect, authorize('admin'), deleteAlumni);

export default router;
