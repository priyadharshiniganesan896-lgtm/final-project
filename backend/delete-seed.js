import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Department from './models/Department.js';
import Student from './models/Student.js';
import Subject from './models/Subject.js';
import Book from './models/Book.js';

dotenv.config();

const deleteData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({ email: { $ne: 'admin@gmail.com' } });
    await Department.deleteMany({});
    await Student.deleteMany({});
    await Subject.deleteMany({});
    await Book.deleteMany({});

    console.log('✅ All seed data deleted (admin preserved)');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

deleteData();
