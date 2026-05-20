import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const checkStudents = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    // Get all students
    const allStudents = await User.find({ role: 'student' });
    const activeStudents = await User.find({ role: 'student', isActive: true });
    const inactiveStudents = await User.find({ role: 'student', isActive: false });

    console.log('\n=== STUDENT COUNT REPORT ===');
    console.log('Total Students in DB:', allStudents.length);
    console.log('Active Students:', activeStudents.length);
    console.log('Inactive Students:', inactiveStudents.length);
    console.log('===========================\n');

    if (activeStudents.length > 0) {
      console.log('Active Students List:');
      activeStudents.forEach((student, index) => {
        console.log(`${index + 1}. ${student.name} (${student.email}) - Reg: ${student.registerNumber || 'N/A'} - ID: ${student._id}`);
      });
    }

    if (inactiveStudents.length > 0) {
      console.log('\nInactive Students List:');
      inactiveStudents.forEach((student, index) => {
        console.log(`${index + 1}. ${student.name} (${student.email}) - Reg: ${student.registerNumber || 'N/A'} - ID: ${student._id}`);
      });
    }

    console.log('\n=== OPTIONS ===');
    console.log('To delete all inactive students, run: node delete-inactive-students.js');
    console.log('To set all students to inactive, run: node deactivate-all-students.js');
    console.log('===============\n');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkStudents();
