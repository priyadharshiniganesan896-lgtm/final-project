import express from 'express';
import { 
  createStaffTimetable, 
  getStaffTimetables, 
  getStaffTimetableById, 
  getStaffTimetableByStaffId,
  getStaffTimetablesByDepartment,
  deleteStaffTimetable,
  createClassTimetable,
  getClassTimetables,
  getClassTimetableById,
  getClassTimetableByYear,
  deleteClassTimetable,
  getAllStaff
} from '../controllers/timetableController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/staff/list', protect, authorize('admin', 'hod'), getAllStaff);

router.post('/staff', protect, authorize('admin', 'hod'), upload.single('timetable_file'), createStaffTimetable);
router.get('/staff', protect, authorize('admin', 'hod', 'faculty'), getStaffTimetables);
router.get('/staff/department/:departmentId', protect, authorize('admin', 'hod', 'faculty'), getStaffTimetablesByDepartment);
router.get('/staff/user/:staffId', protect, authorize('faculty', 'hod'), getStaffTimetableByStaffId);
router.get('/staff/:id', protect, authorize('admin', 'hod'), getStaffTimetableById);
router.delete('/staff/:id', protect, authorize('admin', 'hod'), deleteStaffTimetable);

router.post('/class', protect, authorize('admin', 'hod'), upload.single('timetable_file'), createClassTimetable);
router.get('/class', protect, authorize('admin', 'hod', 'student'), getClassTimetables);
router.get('/class/lookup', protect, authorize('student', 'admin', 'hod'), getClassTimetableByYear);
router.get('/class/:id', protect, authorize('admin', 'hod'), getClassTimetableById);
router.delete('/class/:id', protect, authorize('admin', 'hod'), deleteClassTimetable);

export default router;