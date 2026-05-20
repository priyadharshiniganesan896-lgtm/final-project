import express from 'express';
import { createAnnouncement, getAnnouncements, getAnnouncementById, updateAnnouncement, deleteAnnouncement } from '../controllers/hodAnnouncementController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'hod'), upload.single('media'), createAnnouncement);
router.get('/', getAnnouncements);
router.get('/:id', getAnnouncementById);
router.put('/:id', protect, authorize('admin', 'hod'), upload.single('media'), updateAnnouncement);
router.delete('/:id', protect, authorize('admin', 'hod'), deleteAnnouncement);

export default router;
