import FacultyProfile from '../models/FacultyProfile.js';

export const getOrCreateProfile = async (req, res) => {
  try {
    let profile = await FacultyProfile.findOne({ faculty: req.user._id })
      .populate('faculty', 'name email userId');
    
    if (!profile) {
      profile = await FacultyProfile.create({ 
        faculty: req.user._id,
        personalDetails: {
          name: req.user.name,
          email: req.user.email
        }
      });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProfileById = async (req, res) => {
  try {
    const profile = await FacultyProfile.findById(req.params.id)
      .populate('faculty', 'name email userId');
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllProfiles = async (req, res) => {
  try {
    const profiles = await FacultyProfile.find()
      .populate('faculty', 'name email userId');
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePersonalDetails = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOneAndUpdate(
      { faculty: req.user._id },
      { personalDetails: req.body },
      { new: true, runValidators: true }
    );
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addQualification = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.qualifications.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateQualification = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const qual = profile.qualifications.id(req.params.qualId);
    if (!qual) {
      return res.status(404).json({ message: 'Qualification not found' });
    }
    
    Object.assign(qual, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteQualification = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.qualifications.pull(req.params.qualId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addTeachingExperience = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.teachingExperiences.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTeachingExperience = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const exp = profile.teachingExperiences.id(req.params.expId);
    if (!exp) {
      return res.status(404).json({ message: 'Experience not found' });
    }
    
    Object.assign(exp, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteTeachingExperience = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.teachingExperiences.pull(req.params.expId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addPositionInCollege = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.positionsInCollege.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePositionInCollege = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const pos = profile.positionsInCollege.id(req.params.posId);
    if (!pos) {
      return res.status(404).json({ message: 'Position not found' });
    }
    
    Object.assign(pos, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePositionInCollege = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.positionsInCollege.pull(req.params.posId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addPositionOutside = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.positionsOutside.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePositionOutside = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const pos = profile.positionsOutside.id(req.params.outsideId);
    if (!pos) {
      return res.status(404).json({ message: 'Position not found' });
    }
    
    Object.assign(pos, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePositionOutside = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.positionsOutside.pull(req.params.outsideId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSpecializations = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOneAndUpdate(
      { faculty: req.user._id },
      { specializations: req.body },
      { new: true }
    );
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateResearchGuidance = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOneAndUpdate(
      { faculty: req.user._id },
      { researchGuidance: req.body },
      { new: true }
    );
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addProgrammeAttended = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.programmesAttended.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProgrammeAttended = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const prog = profile.programmesAttended.id(req.params.progId);
    if (!prog) {
      return res.status(404).json({ message: 'Programme not found' });
    }
    
    Object.assign(prog, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProgrammeAttended = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.programmesAttended.pull(req.params.progId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addBookPublished = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.booksPublished.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBookPublished = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const book = profile.booksPublished.id(req.params.bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    Object.assign(book, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteBookPublished = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.booksPublished.pull(req.params.bookId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addSeminarConference = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.seminarsConferences.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSeminarConference = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const sem = profile.seminarsConferences.id(req.params.semId);
    if (!sem) {
      return res.status(404).json({ message: 'Seminar not found' });
    }
    
    Object.assign(sem, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteSeminarConference = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.seminarsConferences.pull(req.params.semId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addJournalArticle = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.journalArticles.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateJournalArticle = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const art = profile.journalArticles.id(req.params.artId);
    if (!art) {
      return res.status(404).json({ message: 'Article not found' });
    }
    
    Object.assign(art, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteJournalArticle = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.journalArticles.pull(req.params.artId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addProject = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.projects.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const proj = profile.projects.id(req.params.projId);
    if (!proj) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    Object.assign(proj, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.projects.pull(req.params.projId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addBoardOfStudies = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.boardOfStudies.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBoardOfStudies = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const bos = profile.boardOfStudies.id(req.params.bosId);
    if (!bos) {
      return res.status(404).json({ message: 'Board of Studies not found' });
    }
    
    Object.assign(bos, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteBoardOfStudies = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.boardOfStudies.pull(req.params.bosId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addCountryVisited = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.countriesVisited.push(req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCountryVisited = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    const cv = profile.countriesVisited.id(req.params.cvId);
    if (!cv) {
      return res.status(404).json({ message: 'Record not found' });
    }
    
    Object.assign(cv, req.body);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCountryVisited = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    profile.countriesVisited.pull(req.params.cvId);
    await profile.save();
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const adminGetAllProfiles = async (req, res) => {
  try {
    const profiles = await FacultyProfile.find()
      .populate('faculty', 'name email userId role');
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const adminUpdateProfile = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOneAndUpdate(
      { faculty: req.params.facultyId },
      req.body,
      { new: true, runValidators: true }
    ).populate('faculty', 'name email userId');
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const adminGetProfile = async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ faculty: req.params.facultyId })
      .populate('faculty', 'name email userId role');
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};