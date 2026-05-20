import Student from '../models/Student.js';
import User from '../models/User.js';
import Department from '../models/Department.js';

export const getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalStaff = await User.countDocuments({ role: { $in: ['faculty', 'librarian', 'hod'] } });
    const totalDepartments = await Department.countDocuments();
    const totalFaculty = await User.countDocuments({ role: { $in: ['faculty', 'hod'] } });

    const studentsByYear = await Student.aggregate([
      {
        $group: {
          _id: '$academicYear',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalStudents,
      totalStaff,
      totalDepartments,
      totalFaculty,
      studentsByYear: studentsByYear.map(item => ({
        year: item._id,
        count: item.count
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
