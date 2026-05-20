import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from './models/Student.js';

dotenv.config();

const updateAcademicYear = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get all unique academic years
    const academicYears = await Student.distinct('academicYear');
    console.log('📅 Existing academic years:', academicYears);

    // Option 1: Update all students to current academic year
    const currentYear = '2025-2026';
    
    console.log(`\n🔄 Updating all students to academic year: ${currentYear}`);
    
    const result = await Student.updateMany(
      {},
      { $set: { academicYear: currentYear } }
    );

    console.log(`✓ Updated ${result.modifiedCount} students\n`);

    // Verify
    const updatedYears = await Student.distinct('academicYear');
    console.log('📅 New academic years:', updatedYears);

    // Show sample students
    const sampleStudents = await Student.find({}).limit(5)
      .select('name registerNo yearOfStudy courseType course academicYear');
    
    console.log('\n📋 Sample students:\n');
    sampleStudents.forEach((stu, idx) => {
      console.log(`${idx + 1}. ${stu.name} (${stu.registerNo}) - Year ${stu.yearOfStudy} - ${stu.courseType} ${stu.course} - ${stu.academicYear}`);
    });

    await mongoose.disconnect();
    console.log('\n✓ Done\n');
  } catch (error) {
    console.error('Error:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

// Run if executed directly
if (process.argv[1].endsWith('update-student-year.js')) {
  updateAcademicYear();
}

export default updateAcademicYear;
