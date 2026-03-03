import Student from '../models/Student.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import { formatDOBToPassword } from '../utils/generators.js';

export const createStudent = async (req, res) => {
  try {
    const studentData = req.body;
    
    // Backend validation for TN certificate numbers
    if (studentData.communityCertificateNo && !/^TN[0-9]{11}$/.test(studentData.communityCertificateNo)) {
      return res.status(400).json({ message: 'Community Certificate must be TN followed by 11 digits' });
    }
    if (studentData.incomeCertificateNo && !/^TN[0-9]{11}$/.test(studentData.incomeCertificateNo)) {
      return res.status(400).json({ message: 'Income Certificate must be TN followed by 11 digits' });
    }
    
    // Parse JSON strings if they exist
    if (typeof studentData.emis === 'string') {
      try {
        studentData.emis = JSON.parse(studentData.emis);
      } catch (e) {
        studentData.emis = { hasEmis: false, emisNo: '' };
      }
    }
    if (typeof studentData.specialAdmission === 'string') {
      try {
        studentData.specialAdmission = JSON.parse(studentData.specialAdmission);
      } catch (e) {
        studentData.specialAdmission = { hasSpecialAdmission: false, quotaDescription: '' };
      }
    }
    if (typeof studentData.firstGraduate === 'string') {
      try {
        studentData.firstGraduate = JSON.parse(studentData.firstGraduate);
      } catch (e) {
        studentData.firstGraduate = { isFirstGraduate: false, certificateNo: '' };
      }
    }
    
    // Validate First Graduate certificate if applicable
    if (studentData.firstGraduate?.isFirstGraduate && !/^TN[0-9]{12}$/.test(studentData.firstGraduate.certificateNo)) {
      return res.status(400).json({ message: 'First Graduate Certificate must be TN followed by 12 digits' });
    }
    
    if (typeof studentData.communicationAddress === 'string') {
      try {
        studentData.communicationAddress = JSON.parse(studentData.communicationAddress);
      } catch (e) {
        studentData.communicationAddress = {};
      }
    }
    
    if (req.file) {
      studentData.photo = req.file.path;
    }

    // Find department
    const department = await Department.findOne({
      courseType: studentData.courseType,
      course: studentData.course,
      branch: studentData.branch
    });

    if (department) {
      studentData.department = department._id;
    } else {
      delete studentData.department;
    }

    const student = await Student.create(studentData);

    const password = formatDOBToPassword(studentData.dob);

    const newUser = new User({
      userId: studentData.registerNo,
      name: studentData.name,
      email: studentData.email,
      password,
      role: 'student',
      dob: studentData.dob,
      phone: studentData.studentMobile,
      department: department?._id
    });
    await newUser.save();

    res.status(201).json({ message: 'Student created successfully', student });
  } catch (error) {
    console.error('Student creation error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getStudents = async (req, res) => {
  try {
    const { academicYear, courseType, course, branch, page = 1, limit = 100 } = req.query;
    
    const query = {};
    if (academicYear) query.academicYear = academicYear;
    if (courseType) query.courseType = courseType;
    if (course) query.course = course;
    if (branch) query.branch = branch;

    if (req.user.role === 'faculty' && req.user.department) {
      const dept = await Department.findById(req.user.department);
      if (dept) {
        query.branch = dept.branch;
      }
    }

    const students = await Student.find(query)
      .populate('department')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ registerNo: 1 });

    const count = await Student.countDocuments(query);

    res.json({
      students,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentFilters = async (req, res) => {
  try {
    const query = req.user.role === 'faculty' ? { department: req.user.department } : {};

    const academicYears = await Student.distinct('academicYear', query);
    const courseTypes = await Student.distinct('courseType', query);
    const courses = await Student.distinct('course', query);
    const branches = await Student.distinct('branch', query);

    res.json({ academicYears, courseTypes, courses, branches });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const updates = req.body;
    
    // Remove photo from updates if it's not a file upload
    if (!req.file && updates.photo) {
      delete updates.photo;
    }
    
    // Remove empty department field
    if (updates.department === '' || updates.department === null) {
      delete updates.department;
    }
    
    // Parse JSON strings if they exist
    if (typeof updates.emis === 'string') {
      try {
        updates.emis = JSON.parse(updates.emis);
      } catch (e) {
        updates.emis = { hasEmis: false, emisNo: '' };
      }
    }
    if (typeof updates.specialAdmission === 'string') {
      try {
        updates.specialAdmission = JSON.parse(updates.specialAdmission);
      } catch (e) {
        updates.specialAdmission = { hasSpecialAdmission: false, quotaDescription: '' };
      }
    }
    if (typeof updates.firstGraduate === 'string') {
      try {
        updates.firstGraduate = JSON.parse(updates.firstGraduate);
      } catch (e) {
        updates.firstGraduate = { isFirstGraduate: false, certificateNo: '' };
      }
    }
    if (typeof updates.communicationAddress === 'string') {
      try {
        updates.communicationAddress = JSON.parse(updates.communicationAddress);
      } catch (e) {
        updates.communicationAddress = {};
      }
    }
    
    if (req.file) {
      updates.photo = req.file.path;
    }

    // Find student by _id or registerNo
    let student;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      // Valid MongoDB ObjectId
      student = await Student.findByIdAndUpdate(req.params.id, updates, { new: true });
    } else {
      // Assume it's registerNo
      student = await Student.findOneAndUpdate({ registerNo: req.params.id }, updates, { new: true });
    }
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // If DOB is updated, update the user password
    if (updates.dob) {
      const password = formatDOBToPassword(updates.dob);
      await User.findOneAndUpdate(
        { userId: student.registerNo },
        { password, dob: updates.dob }
      );
    }
    
    res.json({ message: 'Student updated', student });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    await User.findOneAndDelete({ userId: student.registerNo });
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
