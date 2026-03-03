import Marks from '../models/Marks.js';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';

export const getMarks = async (req, res) => {
  try {
    const { subjectId, examType } = req.query;
    const marks = await Marks.find({ subject: subjectId });
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveMarks = async (req, res) => {
  try {
    const { marks } = req.body;

    for (const mark of marks) {
      await Marks.findOneAndUpdate(
        { student: mark.studentId, subject: mark.subjectId },
        { 
          student: mark.studentId,
          subject: mark.subjectId,
          [mark.examType === 'Internal' ? 'total' : 'external']: mark.internalMarks || mark.externalMarks
        },
        { upsert: true, new: true }
      );
    }

    res.json({ message: 'Marks saved successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveSubjectWiseMarks = async (req, res) => {
  try {
    const { marks, subjectId, academicYear, courseType } = req.body;

    for (const mark of marks) {
      await Marks.findOneAndUpdate(
        { student: mark.studentId, subject: subjectId, academicYear, courseType },
        { 
          student: mark.studentId,
          subject: subjectId,
          academicYear,
          courseType,
          internal1: mark.internal1,
          internal2: mark.internal2,
          avg: mark.avg,
          assignment: mark.assignment,
          attendance: mark.attendance,
          seminar: mark.seminar,
          total: mark.total
        },
        { upsert: true, new: true }
      );
    }

    res.json({ message: 'Saved Successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSubmittedSubjects = async (req, res) => {
  try {
    const { academicYear, courseType } = req.query;

    const subjects = await Marks.find({ academicYear, courseType })
      .distinct('subject')
      .then(ids => Subject.find({ _id: { $in: ids } }));

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentsByFilter = async (req, res) => {
  try {
    const { academicYear, courseType } = req.query;

    const students = await Student.find({ 
      academicYear, 
      courseType 
    }).populate('department');

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveClassWiseMarks = async (req, res) => {
  try {
    const { marks } = req.body;

    for (const mark of marks) {
      await Marks.findByIdAndUpdate(mark.markId, { external: mark.external });
    }

    res.json({ message: 'Saved Successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getClassWiseMarks = async (req, res) => {
  try {
    const { academicYear, courseType } = req.query;

    const marks = await Marks.find({ academicYear, courseType })
      .populate('student')
      .populate('subject');

    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentMarks = async (req, res) => {
  try {
    const { registerNo } = req.params;
    
    const student = await Student.findOne({ registerNo });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const marks = await Marks.find({ student: student._id })
      .populate('subject');

    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getReport = async (req, res) => {
  try {
    const { courseType, academicYear } = req.query;

    const marks = await Marks.find({ courseType, academicYear })
      .populate('student')
      .populate('subject');

    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
