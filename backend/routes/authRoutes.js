import express from 'express';
import { login, getProfile, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, upload.single('photo'), updateProfile);

export default router;
