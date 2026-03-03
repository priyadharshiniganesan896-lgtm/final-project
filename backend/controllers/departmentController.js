import Department from '../models/Department.js';
import { generateDepartmentNumber } from '../utils/generators.js';

export const createDepartment = async (req, res) => {
  try {
    const { courseType, course, branch, departmentCode } = req.body;
    
    const departmentNumber = generateDepartmentNumber();
    
    const department = await Department.create({
      courseType,
      course,
      branch,
      departmentCode,
      departmentNumber
    });

    res.status(201).json({ message: 'Department created', department });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ createdAt: -1 });
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: 'Department updated', department });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
