import User from '../models/User.js';
import Department from '../models/Department.js';
import { generateStaffId, formatDOBToPassword } from '../utils/generators.js';
import { sendStaffCredentials } from '../utils/email.js';

export const createStaff = async (req, res) => {
  try {
    const { name, designation, dob, role, department, email, phone, address, photo } = req.body;

    let staffId, departmentData, departmentName;

    if (role === 'librarian') {
      // Find the highest librarian number
      const existingLibrarians = await User.find({ role: 'librarian' }).sort({ userId: -1 });
      let maxNum = 0;
      existingLibrarians.forEach(lib => {
        const match = lib.userId.match(/LIB(\d+)$/);
        if (match) {
          maxNum = Math.max(maxNum, parseInt(match[1]));
        }
      });
      staffId = generateStaffId('LIB', maxNum + 1);
      departmentName = 'Librarian';
    } else {
      departmentData = await Department.findById(department);
      if (!departmentData) {
        return res.status(404).json({ message: 'Department not found' });
      }

      // Find the highest staff number for this department
      const existingStaff = await User.find({ 
        department, 
        role: 'faculty' 
      }).sort({ userId: -1 });
      
      let maxNum = 0;
      const deptCode = departmentData.departmentCode;
      existingStaff.forEach(staff => {
        const match = staff.userId.match(new RegExp(`${deptCode}(\\d+)$`));
        if (match) {
          maxNum = Math.max(maxNum, parseInt(match[1]));
        }
      });
      
      staffId = generateStaffId(deptCode, maxNum + 1);
      departmentName = departmentData.branch;
    }

    const password = formatDOBToPassword(dob);

    const user = new User({
      userId: staffId,
      name,
      email,
      password,
      role: role === 'librarian' ? 'librarian' : 'faculty',
      designation,
      department: role === 'librarian' ? null : department,
      dob,
      phone,
      address,
      photo: photo || req.file?.path
    });
    await user.save();

    // Try to send email but don't fail if it doesn't work
    let emailResult = { success: false };
    try {
      emailResult = await sendStaffCredentials({
        name,
        userId: staffId,
        email,
        password,
        role: role === 'librarian' ? 'Librarian' : 'Faculty',
        department: departmentName
      });
    } catch (emailError) {
      console.log('Email sending failed (non-critical):', emailError.message);
    }

    res.status(201).json({
      message: 'Staff created successfully',
      staff: { ...user.toObject(), password: undefined },
      emailSent: emailResult.success,
      emailError: emailResult.error
    });
  } catch (error) {
    console.error('Staff creation error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: { $in: ['faculty', 'librarian'] } })
      .populate('department')
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateStaff = async (req, res) => {
  try {
    const updates = req.body;
    if (req.file) {
      updates.photo = req.file.path;
    }

    const staff = await User.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('department')
      .select('-password');
    
    res.json({ message: 'Staff updated', staff });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteStaff = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Staff deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
