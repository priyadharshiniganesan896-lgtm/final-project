import express from 'express';
import { createSubject, getSubjects, getStudentSubjects, updateSubject, deleteSubject } from '../controllers/subjectController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('faculty'), createSubject);
router.get('/', protect, authorize('faculty', 'student'), getSubjects);
router.get('/student', protect, authorize('student'), getStudentSubjects);
router.put('/:id', protect, authorize('faculty'), updateSubject);
router.delete('/:id', protect, authorize('faculty'), deleteSubject);

export default router;
