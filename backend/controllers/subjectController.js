import Subject from '../models/Subject.js';
import User from '../models/User.js';
import Department from '../models/Department.js';

export const createSubject = async (req, res) => {
  try {
    const { course, year, semester, subjectCode, subjectName, department, staffId } = req.body;
    
    let deptId = department;
    if (!deptId) {
      const firstDept = await Department.findOne();
      if (!firstDept) {
        return res.status(400).json({ message: 'No department found. Please create a department first.' });
      }
      deptId = firstDept._id;
    }
    
    const subject = await Subject.create({
      course,
      year,
      semester,
      subjectCode,
      subjectName,
      department: deptId,
      staffId: staffId || null
    });

    res.status(201).json({ message: 'Subject created', subject });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Subject already exists' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const getSubjects = async (req, res) => {
  try {
    const { course, year, semester, department, staffId } = req.query;
    const currentUser = req.user;

    console.log('getSubjects called');
    console.log('Current user:', currentUser?.name, '(', currentUser?.role, ')');
    console.log('Query params:', { course, year, semester, department, staffId });

    const filter = { isActive: true };
    if (course) filter.course = course;
    if (year) filter.year = parseInt(year);
    if (semester) filter.semester = parseInt(semester);
    if (department) filter.department = department;

    // IMPORTANT: If user is faculty, only show subjects assigned to them
    if (currentUser?.role === 'faculty') {
      filter.staffId = currentUser._id;
      console.log('🔒 Faculty user - filtering by staffId:', currentUser._id);
    } else if (staffId) {
      // For admin/hod, only filter if staffId is explicitly provided
      filter.staffId = staffId;
      console.log('🔍 Admin/HOD - filtering by provided staffId:', staffId);
    } else {
      console.log('📢 Admin/HOD - showing all subjects (no staffId filter)');
    }

    console.log('Final Filter:', filter);

    const subjects = await Subject.find(filter)
      .populate('department', 'name')
      .populate('staffId', 'name')
      .sort({ year: 1, semester: 1, subjectName: 1 });

    console.log('Found subjects:', subjects.length);
    subjects.forEach(s => {
      console.log(`  - ${s.subjectName} (${s.subjectCode}), staffId: ${s.staffId?._id || 'null'}`);
    });

    res.json(subjects);
  } catch (error) {
    console.error('getSubjects error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ isActive: true })
      .populate('department', 'name')
      .populate('staffId', 'name')
      .sort({ course: 1, year: 1, semester: 1, subjectName: 1 });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSubjectById = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id)
      .populate('department', 'name')
      .populate('staffId', 'name');
    
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    
    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentSubjects = async (req, res) => {
  try {
    const Student = (await import('../models/Student.js')).default;
    const registerNo = String(req.user.userId || '').trim().toUpperCase();
    const student = await Student.findOne({ registerNo }).populate('department');
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    let departmentId = student.department?._id || student.department || null;

    if (!departmentId && student.branch) {
      const department = await Department.findOne({
        branch: student.branch,
        course: student.course,
        courseType: student.streamType || 'Arts & Science'
      });
      departmentId = department?._id || null;
    }

    if (!departmentId) {
      return res.status(404).json({ message: 'Student department not found' });
    }

    const courseTypeText = String(student.courseType || '').toUpperCase();
    const normalizedCourseType = (
      courseTypeText.includes('PG') ||
      courseTypeText.includes('POST') ||
      courseTypeText.startsWith('M.')
    ) ? 'PG' : 'UG';
    const studyYear = Number(student.yearOfStudy) || 1;

    const subjects = await Subject.find({
      department: departmentId,
      course: normalizedCourseType,
      year: studyYear,
      isActive: true
    }).sort({ semester: 1, subjectCode: 1 });

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const { course, year, semester, subjectCode, subjectName, department, staffId } = req.body;
    
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { course, year, semester, subjectCode, subjectName, department, staffId: staffId || null },
      { new: true }
    ).populate('department', 'name').populate('staffId', 'name');

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    res.json({ message: 'Subject updated', subject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    await Subject.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFacultyList = async (req, res) => {
  try {
    const faculty = await User.find({ role: { $in: ['faculty', 'hod'] }, isActive: true })
      .select('name userId department')
      .populate('department', 'name')
      .sort({ name: 1 });
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
