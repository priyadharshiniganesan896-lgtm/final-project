import express from 'express';
import { login, getProfile, updateProfile, forgotPassword, recoverCredentials } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, upload.single('photo'), updateProfile);
router.post('/forgot-password', protect, forgotPassword);
router.post('/recover-credentials', recoverCredentials);

export default router;
