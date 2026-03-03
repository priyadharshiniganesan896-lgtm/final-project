import TC from '../models/TC.js';
import Student from '../models/Student.js';
import Department from '../models/Department.js';

// Generate TC ID in format: GASYYYYDDNNNN (13 digits)
const generateTCId = async (joiningYear, departmentNumber) => {
  const prefix = 'GAS';
  const year = joiningYear.toString();
  const deptCode = departmentNumber.toString().padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000); // 4-digit random (1000-9999)
  const tcId = `${prefix}${year}${deptCode}${random}`;
  
  // Check uniqueness
  const exists = await TC.findOne({ tcId });
  if (exists) {
    return generateTCId(joiningYear, departmentNumber); // Regenerate if duplicate
  }
  
  return tcId;
};

export const generateTC = async (req, res) => {
  try {
    const tcData = req.body;
    
    // Get student and department info
    const student = await Student.findById(tcData.studentId).populate('department');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Validate required data
    if (!student.dateOfAdmission) {
      return res.status(400).json({ message: 'Student admission date not found' });
    }
    if (!student.department?.departmentNumber) {
      return res.status(400).json({ message: 'Department code not found' });
    }
    
    // Extract joining year from admission date
    const joiningYear = new Date(student.dateOfAdmission).getFullYear();
    const departmentNumber = student.department.departmentNumber;
    
    // Generate TC ID
    const tcId = await generateTCId(joiningYear, departmentNumber);
    
    // Validate TC ID length
    if (tcId.length !== 13) {
      return res.status(500).json({ message: 'TC ID generation failed - invalid length' });
    }

    const tc = await TC.create({
      ...tcData,
      tcId,
      joiningYear,
      departmentCode: departmentNumber,
      student: tcData.studentId,
      issuedBy: req.user._id
    });

    // Update student status
    await Student.findByIdAndUpdate(tcData.studentId, { 
      tcIssued: true, 
      tcId,
      studentStatus: 'TC Issued'
    });

    res.status(201).json({ message: 'TC generated successfully', tc });
  } catch (error) {
    console.error('TC Generation Error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getTCIssuedStudents = async (req, res) => {
  try {
    const tcs = await TC.find().populate('student').sort({ createdAt: -1 });
    res.json(tcs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTCById = async (req, res) => {
  try {
    const tc = await TC.findById(req.params.id).populate('student');
    if (!tc) {
      return res.status(404).json({ message: 'TC not found' });
    }
    res.json(tc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const printTC = async (req, res) => {
  try {
    const tc = await TC.findById(req.params.id).populate('student');
    if (!tc) {
      return res.status(404).json({ message: 'TC not found' });
    }
    res.json(tc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteTC = async (req, res) => {
  try {
    const tc = await TC.findById(req.params.id);
    if (!tc) {
      return res.status(404).json({ message: 'TC not found' });
    }
    
    await Student.findByIdAndUpdate(tc.student, { 
      tcIssued: false, 
      tcId: null,
      studentStatus: 'Active'
    });
    
    await TC.findByIdAndDelete(req.params.id);
    res.json({ message: 'TC deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
