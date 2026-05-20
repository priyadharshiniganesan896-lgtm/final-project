import Alumni from '../models/Alumni.js';

export const registerAlumni = async (req, res) => {
  try {
    const { 
      name, email, phone, startYear, endYear, department, course, address, presentStatus,
      degreeName, collegeUniversity, currentCompany, designation, workLocation,
      businessName, businessType, businessLocation
    } = req.body;
    
    const existingAlumni = await Alumni.findOne({ email });
    if (existingAlumni) {
      return res.status(400).json({ message: 'Email already registered as alumni' });
    }

    const alumni = await Alumni.create({
      name, email, phone, startYear, endYear, department, course, address, presentStatus,
      degreeName, collegeUniversity, currentCompany, designation, workLocation,
      businessName, businessType, businessLocation,
      yearOfPassing: endYear || startYear
    });

    res.status(201).json({ message: 'Alumni registration submitted successfully', alumni });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAlumni = async (req, res) => {
  try {
    const alumni = await Alumni.find({ isVerified: true }).sort({ yearOfPassing: -1 });
    res.json(alumni);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllAlumni = async (req, res) => {
  try {
    const alumni = await Alumni.find().sort({ createdAt: -1 });
    res.json(alumni);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAlumniCount = async (req, res) => {
  try {
    const count = await Alumni.countDocuments({ isVerified: true });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyAlumni = async (req, res) => {
  try {
    const alumni = await Alumni.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true });
    res.json({ message: 'Alumni verified', alumni });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAlumni = async (req, res) => {
  try {
    await Alumni.findByIdAndDelete(req.params.id);
    res.json({ message: 'Alumni deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
