import express from 'express';
import multer from 'multer';
import path from 'path';
import { generateTC, getTCIssuedStudents, getTCById, printTC, deleteTC } from '../controllers/tcController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for logo upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `logo-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files allowed'), false);
    }
  }
});

router.post('/', protect, authorize('admin', 'faculty', 'hod'), upload.single('collegeLogo'), generateTC);
router.get('/', protect, authorize('admin', 'faculty', 'hod'), getTCIssuedStudents);
router.get('/:id', protect, authorize('admin', 'faculty', 'hod'), getTCById);
router.get('/:id/print', protect, authorize('admin', 'faculty', 'hod'), printTC);
router.delete('/:id', protect, authorize('admin'), deleteTC);

export default router;
