import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Department from './models/Department.js';
import Student from './models/Student.js';
import Subject from './models/Subject.js';
import Book from './models/Book.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({ email: { $ne: 'admin@gmail.com' } });
    await Department.deleteMany({});
    await Student.deleteMany({});
    await Subject.deleteMany({});
    await Book.deleteMany({});

    // Create Departments
    const departments = await Department.insertMany([
      { courseType: 'Arts & Science', course: 'B.Sc', branch: 'Computer Science', departmentCode: 'CSC', departmentNumber: '10' },
      { courseType: 'Arts & Science', course: 'B.Sc', branch: 'Physics', departmentCode: 'PHY', departmentNumber: '20' },
      { courseType: 'Arts & Science', course: 'B.Sc', branch: 'Mathematics', departmentCode: 'MAT', departmentNumber: '30' },
      { courseType: 'Arts & Science', course: 'B.A', branch: 'English', departmentCode: 'ENG', departmentNumber: '40' },
      { courseType: 'Arts & Science', course: 'M.Sc', branch: 'Computer Science', departmentCode: 'CSC', departmentNumber: '50' },
    ]);
    console.log('✓ Departments created');

    // Create Faculty
    const faculty = [];
    
    // Faculty 1
    const faculty1 = new User({
      userId: 'GASCCSC01',
      name: 'Dr. Rajesh Kumar',
      email: 'rajesh@college.edu',
      password: '15051985',
      role: 'faculty',
      designation: 'Assistant Professor',
      department: departments[0]._id,
      dob: '1985-05-15',
      phone: '9876543210',
      address: 'Chennai'
    });
    await faculty1.save();
    faculty.push(faculty1);

    // Faculty 2
    const faculty2 = new User({
      userId: 'GASCPHY01',
      name: 'Dr. Priya Sharma',
      email: 'priya@college.edu',
      password: '20061988',
      role: 'faculty',
      designation: 'Associate Professor',
      department: departments[1]._id,
      dob: '1988-06-20',
      phone: '9876543211',
      address: 'Coimbatore'
    });
    await faculty2.save();
    faculty.push(faculty2);

    // Faculty 3
    const faculty3 = new User({
      userId: 'GASCMAT01',
      name: 'Prof. Suresh Babu',
      email: 'suresh@college.edu',
      password: '10031982',
      role: 'faculty',
      designation: 'Professor',
      department: departments[2]._id,
      dob: '1982-03-10',
      phone: '9876543212',
      address: 'Madurai'
    });
    await faculty3.save();
    faculty.push(faculty3);


    // Librarian
    const librarian = new User({
      userId: 'GASCLIB01',
      name: 'Mrs. Lakshmi Devi',
      email: 'lakshmi@college.edu',
      password: '25121990',
      role: 'librarian',
      designation: 'Librarian',
      dob: '1990-12-25',
      phone: '9876543213',
      address: 'Trichy'
    });
    await librarian.save();
    faculty.push(librarian);

    console.log('✓ Faculty created');

    // Create Students
    const students = await Student.insertMany([
      { registerNo: '24CSC001', rollNo: '001', salutation: 'Selvan', name: 'Arun Kumar', dob: '2005-01-15', gender: 'Male', bloodGroup: 'O+', religion: 'Hindu', community: 'BC', caste: 'MBC', aadhaar: '123456789012', fatherName: 'Kumar', motherName: 'Devi', studentMobile: '9876543220', parentMobile: '9876543221', email: 'arun@student.edu', communicationAddress: { state: 'Tamil Nadu', locationType: 'Rural', district: 'Chennai', taluk: 'Tambaram', village: 'Perungalathur', address: '123 Main St', pincode: '600063' }, academicYear: '2024-2025', courseType: 'UG', course: 'B.Sc', branch: 'Computer Science', department: departments[0]._id, dateOfAdmission: '2024-06-15', admissionType: 'Government Quota', registerNo: '24CSC001', rollNo: '001', yearOfStudy: 1, umisNo: 'UMIS001' },
      { registerNo: '24CSC002', rollNo: '002', salutation: 'Selvi', name: 'Divya Lakshmi', dob: '2005-03-20', gender: 'Female', bloodGroup: 'A+', religion: 'Hindu', community: 'BC', caste: 'BC', aadhaar: '123456789013', fatherName: 'Lakshman', motherName: 'Meena', studentMobile: '9876543222', parentMobile: '9876543223', email: 'divya@student.edu', communicationAddress: { state: 'Tamil Nadu', locationType: 'Urban', district: 'Chennai', taluk: 'Tambaram', town: 'Chromepet', address: '456 Park Rd', pincode: '600044' }, academicYear: '2024-2025', courseType: 'UG', course: 'B.Sc', branch: 'Computer Science', department: departments[0]._id, dateOfAdmission: '2024-06-15', admissionType: 'Government Quota', registerNo: '24CSC002', rollNo: '002', yearOfStudy: 1, umisNo: 'UMIS002' },
      { registerNo: '24PHY001', rollNo: '001', salutation: 'Selvan', name: 'Karthik Raja', dob: '2005-05-10', gender: 'Male', bloodGroup: 'B+', religion: 'Hindu', community: 'MBC', caste: 'MBC', aadhaar: '123456789014', fatherName: 'Raja', motherName: 'Selvi', studentMobile: '9876543224', parentMobile: '9876543225', email: 'karthik@student.edu', communicationAddress: { state: 'Tamil Nadu', locationType: 'Rural', district: 'Madurai', taluk: 'Melur', village: 'Alanganallur', address: '789 Temple St', pincode: '625009' }, academicYear: '2024-2025', courseType: 'UG', course: 'B.Sc', branch: 'Physics', department: departments[1]._id, dateOfAdmission: '2024-06-15', admissionType: 'Government Quota', registerNo: '24PHY001', rollNo: '001', yearOfStudy: 1, umisNo: 'UMIS003' },
      { registerNo: '23CSC001', rollNo: '001', salutation: 'Selvan', name: 'Vijay Kumar', dob: '2004-08-15', gender: 'Male', bloodGroup: 'AB+', religion: 'Hindu', community: 'BC', caste: 'BC', aadhaar: '123456789015', fatherName: 'Kumar', motherName: 'Rani', studentMobile: '9876543226', parentMobile: '9876543227', email: 'vijay@student.edu', communicationAddress: { state: 'Tamil Nadu', locationType: 'Urban', district: 'Coimbatore', taluk: 'Coimbatore North', town: 'RS Puram', address: '321 College Rd', pincode: '641002' }, academicYear: '2023-2024', courseType: 'UG', course: 'B.Sc', branch: 'Computer Science', department: departments[0]._id, dateOfAdmission: '2023-06-15', admissionType: 'Management Quota', registerNo: '23CSC001', rollNo: '001', yearOfStudy: 2, umisNo: 'UMIS004' },
      { registerNo: '23CSC002', rollNo: '002', salutation: 'Selvi', name: 'Priya Darshini', dob: '2004-11-25', gender: 'Female', bloodGroup: 'O-', religion: 'Hindu', community: 'BC', caste: 'MBC', aadhaar: '123456789016', fatherName: 'Darshan', motherName: 'Kavitha', studentMobile: '9876543228', parentMobile: '9876543229', email: 'priya@student.edu', communicationAddress: { state: 'Tamil Nadu', locationType: 'Rural', district: 'Trichy', taluk: 'Srirangam', village: 'Thiruvanaikoil', address: '654 River View', pincode: '620005' }, academicYear: '2023-2024', courseType: 'UG', course: 'B.Sc', branch: 'Computer Science', department: departments[0]._id, dateOfAdmission: '2023-06-15', admissionType: 'Government Quota', registerNo: '23CSC002', rollNo: '002', yearOfStudy: 2, umisNo: 'UMIS005' },
    ]);
    console.log('✓ Students created');

    // Create student logins
    for (const student of students) {
      const dob = new Date(student.dob);
      const password = `${String(dob.getDate()).padStart(2, '0')}${String(dob.getMonth() + 1).padStart(2, '0')}${dob.getFullYear()}`;
      const studentUser = new User({
        userId: student.registerNo,
        name: student.name,
        email: student.email,
        password,
        role: 'student',
        dob: student.dob,
        phone: student.studentMobile,
        department: student.department
      });
      await studentUser.save();
    }
    console.log('✓ Student logins created');

    // Create Subjects
    await Subject.insertMany([
      { subjectCode: 'CS101', subjectName: 'Programming in C', department: departments[0]._id, courseType: 'UG', year: 1 },
      { subjectCode: 'CS102', subjectName: 'Data Structures', department: departments[0]._id, courseType: 'UG', year: 1 },
      { subjectCode: 'CS103', subjectName: 'Digital Electronics', department: departments[0]._id, courseType: 'UG', year: 1 },
      { subjectCode: 'CS201', subjectName: 'Database Management', department: departments[0]._id, courseType: 'UG', year: 2 },
      { subjectCode: 'CS202', subjectName: 'Operating Systems', department: departments[0]._id, courseType: 'UG', year: 2 },
      { subjectCode: 'PHY101', subjectName: 'Mechanics', department: departments[1]._id, courseType: 'UG', year: 1 },
      { subjectCode: 'PHY102', subjectName: 'Thermodynamics', department: departments[1]._id, courseType: 'UG', year: 1 },
      { subjectCode: 'MAT101', subjectName: 'Calculus', department: departments[2]._id, courseType: 'UG', year: 1 },
      { subjectCode: 'MAT102', subjectName: 'Linear Algebra', department: departments[2]._id, courseType: 'UG', year: 1 },
    ]);
    console.log('✓ Subjects created');

    // Create Books
    await Book.insertMany([
      { bookId: 'BOOK0001', name: 'Introduction to Algorithms', author: 'Thomas H. Cormen', publication: 'MIT Press', quantity: 10, available: 10 },
      { bookId: 'BOOK0002', name: 'Database System Concepts', author: 'Abraham Silberschatz', publication: 'McGraw-Hill', quantity: 8, available: 8 },
      { bookId: 'BOOK0003', name: 'Operating System Concepts', author: 'Abraham Silberschatz', publication: 'Wiley', quantity: 12, available: 12 },
      { bookId: 'BOOK0004', name: 'Computer Networks', author: 'Andrew S. Tanenbaum', publication: 'Pearson', quantity: 15, available: 15 },
      { bookId: 'BOOK0005', name: 'Artificial Intelligence', author: 'Stuart Russell', publication: 'Pearson', quantity: 6, available: 6 },
      { bookId: 'BOOK0006', name: 'Physics for Scientists', author: 'Raymond A. Serway', publication: 'Cengage', quantity: 20, available: 20 },
      { bookId: 'BOOK0007', name: 'Fundamentals of Physics', author: 'David Halliday', publication: 'Wiley', quantity: 18, available: 18 },
      { bookId: 'BOOK0008', name: 'Advanced Calculus', author: 'James Stewart', publication: 'Cengage', quantity: 10, available: 10 },
      { bookId: 'BOOK0009', name: 'Linear Algebra and Its Applications', author: 'David C. Lay', publication: 'Pearson', quantity: 12, available: 12 },
      { bookId: 'BOOK0010', name: 'English Grammar in Use', author: 'Raymond Murphy', publication: 'Cambridge', quantity: 25, available: 25 },
    ]);
    console.log('✓ Books created');

    console.log('\n✅ Sample data seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Departments: ${departments.length}`);
    console.log(`   Faculty: ${faculty.length}`);
    console.log(`   Students: ${students.length}`);
    console.log(`   Subjects: 9`);
    console.log(`   Books: 10`);
    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: admin@gmail.com / admin123');
    console.log('   Faculty: rajesh@college.edu / 15051985');
    console.log('   Student: 24CSC001 / 15012005');
    console.log('   Librarian: lakshmi@college.edu / 25121990');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
