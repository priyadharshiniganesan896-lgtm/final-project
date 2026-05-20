import Examination from '../models/Examination.js';

export const createExamination = async (req, res) => {
  try {
    const { examName, examType, examDate, description, academicYear } = req.body;
    
    const existingExam = await Examination.findOne({ 
      examName, 
      academicYear: academicYear || undefined 
    });
    
    if (existingExam) {
      return res.status(400).json({ message: 'Examination with this name already exists' });
    }

    const examination = await Examination.create({
      examName,
      examType,
      examDate,
      description,
      academicYear
    });

    res.status(201).json({ message: 'Examination created successfully', examination });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getExaminations = async (req, res) => {
  try {
    const { academicYear, examType, isActive } = req.query;
    
    const query = {};
    if (academicYear) query.academicYear = academicYear;
    if (examType) query.examType = examType;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const examinations = await Examination.find(query).sort({ examDate: -1 });
    res.json(examinations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateExamination = async (req, res) => {
  try {
    const { examName, examType, examDate, description, academicYear, isActive } = req.body;
    
    const examination = await Examination.findByIdAndUpdate(
      req.params.id,
      { examName, examType, examDate, description, academicYear, isActive },
      { new: true, runValidators: true }
    );

    if (!examination) {
      return res.status(404).json({ message: 'Examination not found' });
    }

    res.json({ message: 'Examination updated successfully', examination });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteExamination = async (req, res) => {
  try {
    const examination = await Examination.findByIdAndDelete(req.params.id);

    if (!examination) {
      return res.status(404).json({ message: 'Examination not found' });
    }

    res.json({ message: 'Examination deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
