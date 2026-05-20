import express from 'express';
import { createStudent, getStudents, getStudentFilters, updateStudent, deleteStudent } from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'faculty', 'hod'), upload.single('photo'), createStudent);
router.get('/', protect, authorize('admin', 'faculty', 'hod', 'librarian'), getStudents);
router.get('/filters', protect, authorize('admin', 'faculty', 'hod'), getStudentFilters);
router.put('/:id', protect, authorize('admin', 'faculty', 'hod'), upload.single('photo'), updateStudent);
router.delete('/:id', protect, authorize('admin', 'faculty', 'hod'), deleteStudent);

export default router;
