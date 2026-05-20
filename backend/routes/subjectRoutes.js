import express from 'express';
import { 
  createSubject, 
  getSubjects, 
  getAllSubjects,
  getStudentSubjects, 
  updateSubject, 
  deleteSubject,
  getSubjectById,
  getFacultyList
} from '../controllers/subjectController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/faculty', protect, authorize('admin'), getFacultyList);
router.get('/all', protect, authorize('admin'), getAllSubjects);
router.get('/student', protect, authorize('student'), getStudentSubjects);
router.get('/:id', protect, authorize('admin', 'faculty', 'hod'), getSubjectById);
router.post('/', protect, authorize('admin', 'faculty', 'hod'), createSubject);
router.get('/', protect, authorize('admin', 'faculty', 'hod', 'student'), getSubjects);
router.put('/:id', protect, authorize('admin', 'faculty', 'hod'), updateSubject);
router.delete('/:id', protect, authorize('admin', 'faculty', 'hod'), deleteSubject);

export default router;
