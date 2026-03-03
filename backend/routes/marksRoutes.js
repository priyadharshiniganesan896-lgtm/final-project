import express from 'express';
import { protect } from '../middleware/auth.js';
import { 
  getMarks,
  saveMarks,
  saveSubjectWiseMarks, 
  getSubmittedSubjects, 
  getStudentsByFilter,
  saveClassWiseMarks,
  getClassWiseMarks,
  getStudentMarks,
  getReport
} from '../controllers/marksController.js';

const router = express.Router();

router.get('/', protect, getMarks);
router.post('/', protect, saveMarks);
router.post('/subject-wise', protect, saveSubjectWiseMarks);
router.get('/submitted-subjects', protect, getSubmittedSubjects);
router.get('/students', protect, getStudentsByFilter);
router.post('/class-wise', protect, saveClassWiseMarks);
router.get('/class-wise', protect, getClassWiseMarks);
router.get('/student/:registerNo', protect, getStudentMarks);
router.get('/report', protect, getReport);

export default router;
