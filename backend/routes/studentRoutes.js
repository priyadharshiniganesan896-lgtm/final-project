import express from 'express';
import { createStudent, getStudents, getStudentFilters, updateStudent, deleteStudent } from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'faculty'), upload.single('photo'), createStudent);
router.get('/', protect, authorize('admin', 'faculty', 'librarian'), getStudents);
router.get('/filters', protect, authorize('admin', 'faculty'), getStudentFilters);
router.put('/:id', protect, authorize('admin', 'faculty'), upload.single('photo'), updateStudent);
router.delete('/:id', protect, authorize('admin', 'faculty'), deleteStudent);

export default router;
