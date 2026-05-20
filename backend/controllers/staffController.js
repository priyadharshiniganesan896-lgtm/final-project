import User from '../models/User.js';
import Department from '../models/Department.js';
import Subject from '../models/Subject.js';
import { generateStaffId, formatDOBToPassword } from '../utils/generators.js';
import { sendStaffCredentials } from '../utils/email.js';

export const createStaff = async (req, res) => {
  try {
    const { name, designation, dob, role, department, email, phone, address, photo, assignedSubject, assignedClass } = req.body;
    const normalizedRole = role === 'hod' ? 'hod' : role === 'librarian' ? 'librarian' : 'faculty';

    let staffId, departmentData, departmentName, facultyDepartment;

    if (normalizedRole === 'librarian') {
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
        role: { $in: ['faculty', 'hod'] }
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
      facultyDepartment = departmentData.branch;
    }

    let subjectToAssign = null;
    if (normalizedRole !== 'librarian' && assignedSubject) {
      subjectToAssign = await Subject.findOne({ _id: assignedSubject, department });
      if (!subjectToAssign) {
        return res.status(400).json({ message: 'Selected subject does not belong to selected department' });
      }
    }

    const password = formatDOBToPassword(dob);

    const user = new User({
      userId: staffId,
      name,
      email,
      password,
      role: normalizedRole,
      designation,
      department: normalizedRole === 'librarian' ? null : department,
      facultyDepartment: normalizedRole === 'librarian' ? '' : facultyDepartment,
      assignedSubject: normalizedRole === 'librarian' ? null : (subjectToAssign?._id || null),
      assignedClass: normalizedRole === 'librarian' ? '' : (assignedClass || ''),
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
        role: normalizedRole === 'librarian' ? 'Librarian' : normalizedRole === 'hod' ? 'HOD' : 'Faculty',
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
    const query = { role: { $in: ['faculty', 'hod', 'librarian'] } };
    if (['faculty', 'hod'].includes(req.user.role)) {
      query.role = { $in: ['faculty', 'hod'] };
      query.department = req.user.department;
    }

    const staff = await User.find(query)
      .populate('department')
      .populate('assignedSubject', 'subjectCode subjectName courseType year')
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStaffById = async (req, res) => {
  try {
    const staff = await User.findById(req.params.id)
      .populate('department')
      .populate('assignedSubject', 'subjectCode subjectName courseType year')
      .select('-password');

    if (!staff || !['faculty', 'hod', 'librarian'].includes(staff.role)) {
      return res.status(404).json({ message: 'Staff not found' });
    }

    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateStaff = async (req, res) => {
  try {
    const updates = req.body;
    const targetStaff = await User.findById(req.params.id);
    if (!targetStaff) {
      return res.status(404).json({ message: 'Staff not found' });
    }

    if (updates.role) {
      updates.role = updates.role === 'hod' ? 'hod' : updates.role === 'librarian' ? 'librarian' : 'faculty';
    }

    const finalRole = updates.role || targetStaff.role;
    const finalDepartment = updates.department || targetStaff.department;

    if (finalRole !== 'librarian' && !finalDepartment) {
      return res.status(400).json({ message: 'Department is required for faculty and HOD' });
    }

    if (finalRole === 'librarian') {
      updates.department = null;
      updates.facultyDepartment = '';
      updates.assignedSubject = null;
      updates.assignedClass = '';
    } else {
      const departmentData = await Department.findById(finalDepartment);
      if (!departmentData) {
        return res.status(404).json({ message: 'Department not found' });
      }

      updates.department = finalDepartment;
      updates.facultyDepartment = departmentData.branch;

      const incomingSubject = Object.prototype.hasOwnProperty.call(updates, 'assignedSubject')
        ? updates.assignedSubject
        : targetStaff.assignedSubject;

      if (incomingSubject) {
        const subject = await Subject.findOne({ _id: incomingSubject, department: finalDepartment });
        if (!subject) {
          return res.status(400).json({ message: 'Selected subject does not belong to selected department' });
        }
        updates.assignedSubject = subject._id;
      } else if (incomingSubject === '' || incomingSubject === null) {
        updates.assignedSubject = null;
      }

      if (Object.prototype.hasOwnProperty.call(updates, 'assignedClass') && !updates.assignedClass) {
        updates.assignedClass = '';
      }
    }

    if (req.file) {
      updates.photo = req.file.path;
    }

    const staff = await User.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('department')
      .populate('assignedSubject', 'subjectCode subjectName courseType year')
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
