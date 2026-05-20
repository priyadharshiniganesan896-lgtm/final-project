import EContent from '../models/EContent.js';

export const createEContent = async (req, res) => {
  try {
    const { title, mediaUrl, mediaType, description, department, subject, academicYear } = req.body;
    
    const eContent = await EContent.create({
      title,
      mediaUrl,
      mediaType,
      description,
      uploadedBy: req.user._id,
      department,
      subject,
      academicYear
    });

    await eContent.populate('uploadedBy', 'name');

    res.status(201).json({ message: 'E-Content uploaded successfully', eContent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getEContents = async (req, res) => {
  try {
    const { department, subject, academicYear, mediaType } = req.query;
    
    const query = { isActive: true };
    if (department) query.department = department;
    if (subject) query.subject = subject;
    if (academicYear) query.academicYear = academicYear;
    if (mediaType) query.mediaType = mediaType;

    // If student, only show content from their department
    if (req.user.role === 'student') {
      query.$or = [
        { department: req.user.department },
        { department: null }
      ];
    }

    const eContents = await EContent.find(query)
      .populate('uploadedBy', 'name')
      .populate('department', 'branch')
      .populate('subject', 'subjectName subjectCode')
      .sort({ createdAt: -1 });
    
    res.json(eContents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateEContent = async (req, res) => {
  try {
    const { title, mediaUrl, mediaType, description, academicYear, isActive } = req.body;
    
    const eContent = await EContent.findByIdAndUpdate(
      req.params.id,
      { title, mediaUrl, mediaType, description, academicYear, isActive },
      { new: true, runValidators: true }
    ).populate('uploadedBy', 'name');

    if (!eContent) {
      return res.status(404).json({ message: 'E-Content not found' });
    }

    res.json({ message: 'E-Content updated successfully', eContent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteEContent = async (req, res) => {
  try {
    const eContent = await EContent.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!eContent) {
      return res.status(404).json({ message: 'E-Content not found' });
    }

    res.json({ message: 'E-Content deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
