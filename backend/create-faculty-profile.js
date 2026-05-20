import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Department from './models/Department.js';

dotenv.config();

const createFacultyProfile = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const existing = await User.findOne({
      $or: [{ email: 'meena@college.edu' }, { userId: 'GASCENG01' }]
    });

    if (existing) {
      console.log('Faculty already exists: meena@college.edu / GASCENG01');
      process.exit(0);
    }

    const department = await Department.findOne({ departmentCode: 'ENG' });
    if (!department) {
      console.log('English department not found. Create department first.');
      process.exit(1);
    }

    const faculty = await User.create({
      userId: 'GASCENG01',
      name: 'Dr. Meena Karthikeyan',
      email: 'meena@college.edu',
      password: '12071987',
      role: 'faculty',
      designation: 'Assistant Professor',
      department: department._id,
      dob: '1987-07-12',
      phone: '9876543214',
      address: 'Salem',
      residentialAddress: '12, Teachers Colony, Salem, Tamil Nadu',
      facultyDepartment: 'English',
      experienceOtherCollege: 5,
      experienceInThisCollege: 3,
      qualifications: [
        {
          degree: 'M.A',
          discipline: 'English Literature',
          institution: 'University of Madras',
          year: '2010'
        },
        {
          degree: 'Ph.D',
          discipline: 'English',
          institution: 'Bharathiar University',
          year: '2016'
        }
      ],
      teachingExperiences: [
        {
          level: 'UG',
          years: 5,
          fromTo: '2016 - 2021'
        },
        {
          level: 'PG',
          years: 3,
          fromTo: '2021 - 2024'
        }
      ]
    });

    console.log('Faculty created successfully');
    console.log(`Login: ${faculty.email} / 12071987`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

createFacultyProfile();
