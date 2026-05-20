import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './models/Department.js';
import AcademicDepartment from './models/AcademicDepartment.js';

dotenv.config();

const checkDepartments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
    
    const adminDepts = await Department.find();
    const academicDepts = await AcademicDepartment.find();
    
    console.log('\n=== ADMIN DEPARTMENTS (Department model) ===');
    console.log('Total:', adminDepts.length);
    adminDepts.forEach(d => {
      console.log(`- ${d.branch} (courseType: "${d.courseType}" - ${d.course})`);
      console.log(`  Slug would be: ${d.branch.toLowerCase().replace(/\s+/g, '-')}`);
    });
    
    console.log('\n=== ACADEMIC DEPARTMENTS (AcademicDepartment model) ===');
    console.log('Total:', academicDepts.length);
    academicDepts.forEach(d => {
      console.log(`- ${d.name} (${d.type})`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkDepartments();
