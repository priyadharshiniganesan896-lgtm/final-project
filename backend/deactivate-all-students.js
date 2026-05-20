import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const deactivateAllStudents = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const result = await User.updateMany(
      { role: 'student' },
      { $set: { isActive: false } }
    );

    console.log(`\nDeactivated ${result.modifiedCount} students`);
    console.log('All students are now inactive (isActive: false)');
    console.log('They will not appear in the stats count.\n');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

deactivateAllStudents();
