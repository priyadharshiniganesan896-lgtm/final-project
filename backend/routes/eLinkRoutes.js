import express from 'express';
import { getELinks, getAllELinks, createELink, updateELink, deleteELink, getELinkById } from '../controllers/eLinkController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getELinks);
router.get('/all', protect, authorize('admin'), getAllELinks);
router.get('/:id', protect, authorize('admin'), getELinkById);
router.post('/', protect, authorize('admin'), createELink);
router.put('/:id', protect, authorize('admin'), updateELink);
router.delete('/:id', protect, authorize('admin'), deleteELink);

export default router;
