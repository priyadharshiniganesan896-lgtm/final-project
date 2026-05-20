import Marks from '../models/Marks.js';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';
import Examination from '../models/Examination.js';
import User from '../models/User.js';

// ==================== NEW: Get Faculty's Assigned Subjects ====================
export const getFacultySubjects = async (req, res) => {
  try {
    const facultyId = req.user._id;
    const facultyName = req.user.name;
    const facultyRole = req.user.role;
    const { courseType, academicYear } = req.query;

    console.log('═══════════════════════════════════════════');
    console.log('📋 getFacultySubjects called');
    console.log(`   Faculty: ${facultyName} (${facultyRole})`);
    console.log(`   ID: ${facultyId}`);
    console.log(`   Params: courseType=${courseType}, academicYear=${academicYear}`);

    const filter = {
      isActive: true,
      staffId: facultyId  // ← Only subjects assigned to this faculty
    };

    if (courseType) {
      filter.course = courseType;
      console.log(`   Filter by courseType: ${courseType}`);
    }

    if (academicYear) {
      filter.academicYear = academicYear;
      console.log(`   Filter by academicYear: ${academicYear}`);
    }

    console.log('   Final filter:', JSON.stringify(filter));

    const subjects = await Subject.find(filter)
      .populate('department', 'name')
      .sort({ year: 1, semester: 1, subjectCode: 1 });

    console.log(`   ✅ Found ${subjects.length} subject(s)`);
    subjects.forEach(s => {
      console.log(`      - ${s.subjectCode}: ${s.subjectName}`);
    });
    console.log('═══════════════════════════════════════════');

    res.json(subjects);
  } catch (error) {
    console.error('❌ getFacultySubjects error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get marks with filters
export const getMarks = async (req, res) => {
  try {
    const { subjectId, examName, academicYear, studentId } = req.query;
    
    const query = {};
    if (subjectId) query.subject = subjectId;
    if (examName) query.examName = examName;
    if (academicYear) query.academicYear = academicYear;
    if (studentId) query.student = studentId;
    
    const marks = await Marks.find(query)
      .populate('student', 'name registerNo')
      .populate('subject', 'subjectCode subjectName')
      .populate('faculty', 'name')
      .sort({ createdAt: -1 });
    
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get students for mark entry
export const getStudentsForMarks = async (req, res) => {
  try {
    const { subjectId, academicYear } = req.query;

    if (!subjectId) {
      return res.status(400).json({ message: 'Subject ID is required' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    console.log('Subject:', subject.subjectCode, 'Course:', subject.course, 'Year:', subject.year);

    // Find students matching subject's course and year
    // More flexible query - doesn't require exact academic year match
    const query = {
      courseType: subject.course,
      yearOfStudy: subject.year
    };

    // Only filter by academic year if provided and students exist with that year
    // Otherwise, show all matching students regardless of academic year
    if (academicYear) {
      const studentsWithAcademicYear = await Student.countDocuments({
        ...query,
        academicYear: academicYear
      });
      
      if (studentsWithAcademicYear > 0) {
        query.academicYear = academicYear;
      } else {
        console.log(`No students found for academic year ${academicYear}, showing all matching students`);
      }
    }

    const students = await Student.find(query)
      .select('name registerNo yearOfStudy courseType course academicYear')
      .sort({ name: 1 });

    console.log(`Found ${students.length} students for subject ${subject.subjectCode}`);

    res.json({ subject, students });
  } catch (error) {
    console.error('Get students for marks error:', error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== NEW: Get Faculty's Students for Mark Entry ====================
export const getFacultyStudents = async (req, res) => {
  try {
    const { subjectId, academicYear } = req.query;
    const facultyId = req.user._id;

    if (!subjectId) {
      return res.status(400).json({ message: 'Subject ID is required' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Verify faculty is assigned to this subject
    if (subject.staffId?.toString() !== facultyId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not assigned to this subject' });
    }

    console.log('Subject:', subject.subjectCode, 'Course:', subject.course, 'Year:', subject.year);

    // Find students matching subject's course and year
    const query = {
      courseType: subject.course,
      yearOfStudy: subject.year
    };

    // Flexible academic year matching
    if (academicYear) {
      const studentsWithAcademicYear = await Student.countDocuments({
        ...query,
        academicYear: academicYear
      });
      
      if (studentsWithAcademicYear > 0) {
        query.academicYear = academicYear;
      } else {
        console.log(`No students found for academic year ${academicYear}, showing all matching students`);
      }
    }

    const students = await Student.find(query)
      .select('name registerNo yearOfStudy courseType course academicYear')
      .sort({ name: 1 });

    console.log(`Found ${students.length} students for faculty ${facultyId}`);

    res.json({ subject, students });
  } catch (error) {
    console.error('Get faculty students error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Save marks
export const saveMarks = async (req, res) => {
  try {
    const { marks, subjectId, examName, academicYear } = req.body;
    const facultyId = req.user._id;

    if (!subjectId || !academicYear) {
      return res.status(400).json({ message: 'Subject and academic year are required' });
    }

    if (!marks || !Array.isArray(marks) || marks.length === 0) {
      return res.status(400).json({ message: 'Marks array is required' });
    }

    // Verify faculty is assigned to this subject
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (req.user.role === 'faculty' && subject.staffId?.toString() !== facultyId.toString()) {
      return res.status(403).json({ message: 'You are not authorized to enter marks for this subject' });
    }

    // Use provided examName or generate a default one
    const examNameToUse = examName || `Exam-${academicYear}`;

    // Save marks for each student
    for (const mark of marks) {
      let internal = mark.internalMarks;
      let external = mark.externalMarks;
      let total = 0;
      let status = 'present';

      if (mark.status === 'absent') {
        internal = 'A';
        external = 'A';
        total = 'A';
        status = 'absent';
      } else {
        internal = Number(internal) || 0;
        external = Number(external) || 0;

        // Validate marks
        if (internal > 50) {
          return res.status(400).json({
            message: `Internal marks cannot exceed 50 for ${mark.studentName}`
          });
        }
        if (external > 100) {
          return res.status(400).json({
            message: `External marks cannot exceed 100 for ${mark.studentName}`
          });
        }

        total = internal + external;
      }

      await Marks.findOneAndUpdate(
        {
          student: mark.studentId,
          subject: subjectId,
          examName: examNameToUse,
          academicYear: academicYear
        },
        {
          student: mark.studentId,
          subject: subjectId,
          exam: mark.examId || null,
          examName: examNameToUse,
          faculty: facultyId,
          academicYear: academicYear,
          courseType: subject.course,
          internalMarks: internal,
          externalMarks: external,
          totalMarks: total,
          status: status
        },
        { upsert: true, new: true }
      );
    }

    res.json({ message: 'Marks saved successfully' });
  } catch (error) {
    console.error('Save marks error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get student marks (for student report)
export const getStudentMarks = async (req, res) => {
  try {
    const { registerNo } = req.params;
    
    const student = await Student.findOne({ registerNo });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    const marks = await Marks.find({ student: student._id })
      .populate('subject', 'subjectCode subjectName')
      .populate('faculty', 'name')
      .sort({ examName: 1, createdAt: -1 });
    
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get examinations
export const getExaminations = async (req, res) => {
  try {
    const examinations = await Examination.find({ isActive: true })
      .sort({ examDate: -1 });
    res.json(examinations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete marks for a student
export const deleteMarks = async (req, res) => {
  try {
    const { studentId, subjectId, academicYear } = req.body;
    const facultyId = req.user._id;

    if (!studentId || !subjectId || !academicYear) {
      return res.status(400).json({ message: 'Student ID, Subject ID, and Academic Year are required' });
    }

    // Verify faculty is assigned to this subject
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (req.user.role === 'faculty' && subject.staffId?.toString() !== facultyId.toString()) {
      return res.status(403).json({ message: 'You are not authorized to delete marks for this subject' });
    }

    // Delete marks
    await Marks.deleteOne({
      student: studentId,
      subject: subjectId,
      academicYear: academicYear
    });

    res.json({ message: 'Marks deleted successfully' });
  } catch (error) {
    console.error('Delete marks error:', error);
    res.status(500).json({ message: error.message });
  }
};
