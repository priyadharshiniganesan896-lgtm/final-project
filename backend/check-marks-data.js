import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Subject from './models/Subject.js';
import Student from './models/Student.js';
import Department from './models/Department.js';
import User from './models/User.js';

dotenv.config();

const checkData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get all subjects
    const subjects = await Subject.find({ isActive: true })
      .populate('department', 'name')
      .populate('staffId', 'name');
    
    console.log(`📚 Found ${subjects.length} active subjects:\n`);
    subjects.forEach((subj, idx) => {
      console.log(`${idx + 1}. ${subj.subjectCode} - ${subj.subjectName}`);
      console.log(`   Course: ${subj.course} | Year: ${subj.year} | Semester: ${subj.semester}`);
      console.log(`   Department: ${subj.department?.name || 'N/A'}`);
      console.log(`   Staff: ${subj.staffId?.name || 'Unassigned'}`);
      console.log(`   Academic Year: ${subj.academicYear}`);
      console.log('');
    });

    if (subjects.length === 0) {
      console.log('⚠️  No subjects found. Please create subjects first.\n');
    } else {
      // Check students for first subject
      const firstSubject = subjects[0];
      console.log(`🔍 Checking students for: ${firstSubject.subjectCode}`);
      console.log(`   Query: courseType=${firstSubject.course}, yearOfStudy=${firstSubject.year}\n`);

      const studentQuery = {
        courseType: firstSubject.course,
        yearOfStudy: firstSubject.year
      };

      const students = await Student.find(studentQuery)
        .select('name registerNo yearOfStudy courseType course academicYear isActive')
        .limit(10);

      console.log(`   Found ${students.length} students (showing first 10):\n`);
      students.forEach((stu, idx) => {
        console.log(`${idx + 1}. ${stu.name} (${stu.registerNo})`);
        console.log(`   Year: ${stu.yearOfStudy} | Course: ${stu.courseType} | Course Name: ${stu.course}`);
        console.log(`   Academic Year: ${stu.academicYear} | Active: ${stu.isActive}`);
        console.log('');
      });

      if (students.length === 0) {
        console.log('⚠️  No students found matching this criteria.\n');
        
        // Show what students exist
        const allStudents = await Student.find({}).limit(5);
        if (allStudents.length > 0) {
          console.log('📋 Existing students in database:\n');
          allStudents.forEach((stu, idx) => {
            console.log(`${idx + 1}. ${stu.name} (${stu.registerNo})`);
            console.log(`   Year: ${stu.yearOfStudy} | CourseType: ${stu.courseType} | Course: ${stu.course}`);
            console.log(`   AcademicYear: ${stu.academicYear}`);
            console.log('');
          });
        } else {
          console.log('⚠️  No students in database. Please seed student data first.\n');
        }
      }
    }

    // Show department list
    const departments = await Department.find({}).select('name course');
    console.log(`\n🏛️  Departments:\n`);
    departments.forEach(dept => {
      console.log(`- ${dept.name} (${dept.course})`);
    });

    await mongoose.disconnect();
    console.log('\n✓ Done\n');
  } catch (error) {
    console.error('Error:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

checkData();
