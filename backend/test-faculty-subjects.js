import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Subject from './models/Subject.js';
import User from './models/User.js';
import jwt from 'jsonwebtoken';

dotenv.config();

const testFacultySubjects = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get all faculty users
    const facultyUsers = await User.find({ role: { $in: ['faculty', 'hod'] } })
      .select('_id name email role');
    
    console.log('👥 Faculty Users:\n');
    for (const user of facultyUsers) {
      console.log(`\n${user.name} (${user.email})`);
      console.log(`   ID: ${user._id}`);
      console.log(`   Role: ${user.role}`);
      
      // Find subjects assigned to this faculty
      const subjects = await Subject.find({ 
        isActive: true, 
        staffId: user._id 
      }).select('subjectCode subjectName course year semester academicYear');
      
      console.log(`   📚 Assigned Subjects: ${subjects.length}`);
      subjects.forEach(subj => {
        console.log(`      - ${subj.subjectCode}: ${subj.subjectName}`);
        console.log(`        ${subj.course} Year ${subj.year} Sem ${subj.semester} (${subj.academicYear})`);
      });
    }

    // Generate test token for first faculty
    if (facultyUsers.length > 0) {
      const testUser = facultyUsers[0];
      const token = jwt.sign(
        { id: testUser._id, role: testUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );
      
      console.log('\n\n🔑 Test Token for ' + testUser.name + ':');
      console.log(token);
      console.log('\nUse this token to test: GET /api/marks/faculty/subjects');
      console.log('Header: Authorization: Bearer ' + token);
    }

    // Check for unassigned subjects
    const unassigned = await Subject.find({ 
      isActive: true, 
      staffId: null 
    }).select('subjectCode subjectName');
    
    if (unassigned.length > 0) {
      console.log('\n\n⚠️  Unassigned Subjects:\n');
      unassigned.forEach(subj => {
        console.log(`   - ${subj.subjectCode}: ${subj.subjectName}`);
      });
    }

    await mongoose.disconnect();
    console.log('\n✓ Done\n');
  } catch (error) {
    console.error('Error:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

testFacultySubjects();
