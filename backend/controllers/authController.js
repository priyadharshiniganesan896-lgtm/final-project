import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (role === 'student') {
      const student = await Student.findOne({ registerNo: email }).populate('department');
      if (!student) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const user = await User.findOne({ userId: email, role: 'student' });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
      });

      return res.json({
        token,
        user: {
          id: user._id,
          userId: user.userId,
          name: user.name,
          email: user.email,
          role: user.role,
          studentData: student
        }
      });
    }

    const user = await User.findOne({ email, role }).populate('department');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    res.json({
      token,
      user: {
        id: user._id,
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        photo: user.photo
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    if (req.user.role === 'student') {
      const student = await Student.findOne({ registerNo: req.user.userId }).populate('department');
      return res.json({ user: req.user, studentData: student });
    }
    const user = await User.findById(req.user._id).populate('department').select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    if (req.file) {
      updates.photo = req.file.path;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
