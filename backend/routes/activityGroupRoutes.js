import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createActivityGroup,
  getActivityGroups,
  getActivityGroupById,
  updateActivityGroup,
  deleteActivityGroup,
  getMyDashboardData,
  updateMyAboutSection,
  addActivityStudent,
  getActivityStudents,
  updateActivityStudent,
  deleteActivityStudent,
  addMyEvent,
  deleteMyEvent,
  addMyGalleryImage,
  deleteMyGalleryImage
} from '../controllers/activityGroupController.js';

const router = express.Router();

// Public routes
router.get('/', getActivityGroups);
router.get('/:id', getActivityGroupById);

// Admin Only Routes for Website Management
router.post('/', protect, authorize('admin'), createActivityGroup);
router.put('/:id', protect, authorize('admin'), updateActivityGroup);
router.delete('/:id', protect, authorize('admin'), deleteActivityGroup);

// Sub-Admin Dashboard Routes
router.get('/my/dashboard', protect, getMyDashboardData);
router.put('/my/about', protect, updateMyAboutSection);

router.post('/my/students', protect, addActivityStudent);
router.get('/my/students', protect, getActivityStudents);
router.put('/my/students/:id', protect, updateActivityStudent);
router.delete('/my/students/:id', protect, deleteActivityStudent);

router.post('/my/events', protect, addMyEvent);
router.delete('/my/events/:eventId', protect, deleteMyEvent);

router.post('/my/gallery', protect, addMyGalleryImage);
router.delete('/my/gallery/:imageId', protect, deleteMyGalleryImage);

export default router;
