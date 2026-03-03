import Subject from '../models/Subject.js';

export const createSubject = async (req, res) => {
  try {
    const { subjectCode, subjectName, courseType, year } = req.body;
    
    const subject = await Subject.create({
      subjectCode,
      subjectName,
      department: req.user.department,
      courseType,
      year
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
    const { courseType, year } = req.query;
    
    const query = { department: req.user.department };
    if (courseType) query.courseType = courseType;
    if (year) query.year = parseInt(year);

    const subjects = await Subject.find(query).sort({ year: 1, subjectCode: 1 });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentSubjects = async (req, res) => {
  try {
    const Student = (await import('../models/Student.js')).default;
    const student = await Student.findOne({ registerNo: req.user.userId }).populate('department');
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const subjects = await Subject.find({
      department: student.department._id,
      courseType: student.courseType === 'UG' ? 'UG' : 'PG',
      year: student.yearOfStudy
    });

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const { subjectName } = req.body;
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { subjectName },
      { new: true }
    );
    res.json({ message: 'Subject updated', subject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
