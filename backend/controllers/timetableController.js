import StaffTimetable from '../models/StaffTimetable.js';
import ClassTimetable from '../models/ClassTimetable.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

export const createStaffTimetable = async (req, res) => {
  try {
    const { staff_id, department_id } = req.body;
    
    if (!staff_id) {
      return res.status(400).json({ message: 'Staff ID is required' });
    }

    const staffObjectId = new mongoose.Types.ObjectId(staff_id);
    const staff = await User.findById(staffObjectId);
    if (!staff || !['faculty', 'hod'].includes(staff.role)) {
      return res.status(404).json({ message: 'Staff not found' });
    }

    let deptId = department_id;
    if (!deptId && staff.department) {
      deptId = staff.department;
    }
    
    if (!deptId) {
      return res.status(400).json({ message: 'Department ID is required' });
    }

    const existingTimetable = await StaffTimetable.findOne({
      $or: [
        { staff_id: staffObjectId },
        { staff_id: staff_id }
      ]
    });
    if (existingTimetable) {
      await StaffTimetable.findByIdAndUpdate(existingTimetable._id, {
        timetable_file: req.file?.path || req.body.timetable_file,
        department_id: new mongoose.Types.ObjectId(deptId),
        created_by: req.user?._id || new mongoose.Types.ObjectId(req.body.created_by)
      });
      return res.json({ message: 'Staff timetable updated successfully' });
    }

    const timetable = new StaffTimetable({
      staff_id: staffObjectId,
      department_id: new mongoose.Types.ObjectId(deptId),
      timetable_file: req.file?.path || req.body.timetable_file,
      created_by: req.user?._id || new mongoose.Types.ObjectId(req.body.created_by)
    });

    await timetable.save();
    res.status(201).json({ message: 'Staff timetable created successfully', timetable });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStaffTimetables = async (req, res) => {
  try {
    let query = {};
    
    // If user is faculty, only show their own timetable
    if (req.user.role === 'faculty') {
      query.staff_id = req.user._id;
    }
    
    // If user is HOD, show all timetables in their department
    if (req.user.role === 'hod' && req.user.department) {
      query.department_id = req.user.department;
    }
    
    // Admin can see all timetables (no filter)
    
    const timetables = await StaffTimetable.find(query)
      .populate({
        path: 'staff_id',
        select: 'name userId designation department',
        populate: { path: 'department', select: 'name' }
      })
      .populate({
        path: 'created_by',
        select: 'name'
      })
      .sort({ createdAt: -1 });
    res.json(timetables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStaffTimetableById = async (req, res) => {
  try {
    const timetable = await StaffTimetable.findById(req.params.id)
      .populate({
        path: 'staff_id',
        select: 'name userId designation department',
        populate: { path: 'department', select: 'name' }
      });
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStaffTimetableByStaffId = async (req, res) => {
  try {
    const staffId = req.params.staffId;
    
    // Faculty can only view their own timetable
    if (req.user.role === 'faculty' && req.user._id.toString() !== staffId) {
      return res.status(403).json({ message: 'Access denied. You can only view your own timetable.' });
    }
    
    const timetable = await StaffTimetable.findOne({
      $or: [
        { staff_id: new mongoose.Types.ObjectId(staffId) },
        { staff_id: staffId }
      ]
    })
      .populate({
        path: 'staff_id',
        select: 'name userId designation department',
        populate: { path: 'department', select: 'name' }
      });
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStaffTimetablesByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    // Faculty cannot access this endpoint
    if (req.user.role === 'faculty') {
      return res.status(403).json({ message: 'Access denied. Faculty can only view their own timetable.' });
    }
    
    // HOD can only view timetables in their department
    if (req.user.role === 'hod' && req.user.department.toString() !== departmentId) {
      return res.status(403).json({ message: 'Access denied. You can only view timetables in your department.' });
    }
    
    const timetables = await StaffTimetable.find({ 
      department_id: new mongoose.Types.ObjectId(departmentId) 
    })
      .populate({
        path: 'staff_id',
        select: 'name userId designation department',
        populate: { path: 'department', select: 'name' }
      })
      .populate({
        path: 'created_by',
        select: 'name'
      })
      .sort({ createdAt: -1 });
    res.json(timetables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteStaffTimetable = async (req, res) => {
  try {
    console.log('Delete called with id:', req.params.id);
    const { id } = req.params;
    let timetable;
    try {
      timetable = await StaffTimetable.findByIdAndDelete(new mongoose.Types.ObjectId(id));
    } catch (e) {
      timetable = await StaffTimetable.findByIdAndDelete(id);
    }
    console.log('Deleted timetable:', timetable);
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    res.json({ message: 'Staff timetable deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const createClassTimetable = async (req, res) => {
  try {
    const { courseType, year } = req.body;
    
    if (!courseType || !year) {
      return res.status(400).json({ message: 'Course type and year are required' });
    }

    const existingTimetable = await ClassTimetable.findOne({ courseType, year });
    if (existingTimetable) {
      await ClassTimetable.findByIdAndUpdate(existingTimetable._id, {
        timetable_file: req.file?.path || req.body.timetable_file
      });
      return res.json({ message: 'Class timetable updated successfully' });
    }

    const timetable = new ClassTimetable({
      courseType,
      year,
      timetable_file: req.file?.path || req.body.timetable_file
    });

    await timetable.save();
    res.status(201).json({ message: 'Class timetable created successfully', timetable });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getClassTimetables = async (req, res) => {
  try {
    const timetables = await ClassTimetable.find().sort({ createdAt: -1 });
    res.json(timetables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getClassTimetableById = async (req, res) => {
  try {
    const timetable = await ClassTimetable.findById(req.params.id);
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getClassTimetableByYear = async (req, res) => {
  try {
    const { courseType, year } = req.query;
    const query = {};
    
    if (courseType) {
      query.courseType = courseType;
    }
    if (year) {
      query.year = year;
    }
    
    const timetable = await ClassTimetable.findOne(query);
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found for this year' });
    }
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteClassTimetable = async (req, res) => {
  try {
    const timetable = await ClassTimetable.findByIdAndDelete(req.params.id);
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    res.json({ message: 'Class timetable deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: { $in: ['faculty', 'hod'] } })
      .select('name userId designation')
      .sort({ name: 1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};