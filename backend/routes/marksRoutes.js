import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getMarks,
  getStudentsForMarks,
  saveMarks,
  getStudentMarks,
  getExaminations,
  getFacultySubjects,
  getFacultyStudents,
  deleteMarks
} from '../controllers/marksController.js';

const router = express.Router();

// Existing routes
router.get('/', protect, getMarks);
router.get('/students', protect, authorize('faculty', 'hod'), getStudentsForMarks);
router.post('/', protect, authorize('faculty', 'hod'), saveMarks);
router.get('/student/:registerNo', protect, getStudentMarks);
router.get('/examinations', protect, getExaminations);

// New faculty-specific routes
router.get('/faculty/subjects', protect, authorize('faculty', 'hod'), getFacultySubjects);
router.get('/faculty/students', protect, authorize('faculty', 'hod'), getFacultyStudents);
router.post('/faculty/save', protect, authorize('faculty', 'hod'), saveMarks);
router.delete('/', protect, authorize('faculty', 'hod'), deleteMarks);

export default router;
