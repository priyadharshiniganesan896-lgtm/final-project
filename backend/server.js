import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import fs from 'fs';

// Load environment variables FIRST
dotenv.config();

// Now import everything else
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import subjectRoutes from './routes/subjectRoutes.js';
import marksRoutes from './routes/marksRoutes.js';
import tcRoutes from './routes/tcRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import websiteRoutes from './routes/websiteRoutes.js';
import eLinkRoutes from './routes/eLinkRoutes.js';
import alumniRoutes from './routes/alumniRoutes.js';
import activityGroupRoutes from './routes/activityGroupRoutes.js';
import timetableRoutes from './routes/timetableRoutes.js';
import hodAnnouncementRoutes from './routes/hodAnnouncementRoutes.js';
import examinationRoutes from './routes/examinationRoutes.js';
import eContentRoutes from './routes/eContentRoutes.js';
import facultyProfileRoutes from './routes/facultyProfileRoutes.js';
import User from './models/User.js';
import { upload } from './middleware/upload.js';

const app = express();

connectDB();

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Debug all API requests
app.use('/api', (req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use('/uploads', express.static('uploads'));

const createDefaultAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@gmail.com' });
    if (!adminExists) {
      await User.create({
        userId: 'ADMIN001',
        name: 'System Administrator',
        email: 'admin@gmail.com',
        password: 'admin123',
        role: 'admin'
      });
      console.log('Default admin created');
    }
  } catch (error) {
    console.error('Admin creation error:', error);
  }
};

createDefaultAdmin();

// Public upload route for admin panel
app.post('/api/upload', (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err);
      return res.status(400).json({ message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
      message: 'File uploaded successfully',
      filename: req.file.filename,
      path: `/uploads/${req.file.filename}`
    });
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/tc', tcRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/website', websiteRoutes);
app.use('/api/hod-announcements', hodAnnouncementRoutes);
app.use('/api/examinations', examinationRoutes);
app.use('/api/econtent', eContentRoutes);
app.use('/api/elinks', eLinkRoutes);
app.use('/api/faculty-profile', facultyProfileRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/activity-groups', activityGroupRoutes);
app.use('/api/timetable', timetableRoutes);

// Test email endpoint
app.post('/api/test-email', async (req, res) => {
  try {
    const { sendEmail } = await import('./utils/email.js');
    const result = await sendEmail({
      to: 'uk067247@gmail.com',
      subject: 'Test Email from College Management System',
      html: '<h1>Test Email</h1><p>If you receive this, email configuration is working!</p>',
      text: 'Test Email - If you receive this, email configuration is working!'
    });
    res.json({ message: 'Email test completed', result });
  } catch (error) {
    res.status(500).json({ message: 'Email test failed', error: error.message });
  }
});

// Test delete endpoint (remove after testing)
app.delete('/api/test-delete/:id', async (req, res) => {
  try {
    const StaffTimetable = (await import('./models/StaffTimetable.js')).default;
    const mongoose = (await import('mongoose')).default;
    const result = await StaffTimetable.findByIdAndDelete(new mongoose.Types.ObjectId(req.params.id));
    console.log('Test delete result:', result);
    res.json({ message: 'Deleted', result });
  } catch (error) {
    console.error('Test delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'College Management API' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
