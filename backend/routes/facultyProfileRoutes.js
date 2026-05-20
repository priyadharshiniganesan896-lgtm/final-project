import express from 'express';
import { 
  getOrCreateProfile, 
  getProfileById, 
  getAllProfiles,
  updatePersonalDetails,
  addQualification,
  updateQualification,
  deleteQualification,
  addTeachingExperience,
  updateTeachingExperience,
  deleteTeachingExperience,
  addPositionInCollege,
  updatePositionInCollege,
  deletePositionInCollege,
  addPositionOutside,
  updatePositionOutside,
  deletePositionOutside,
  updateSpecializations,
  updateResearchGuidance,
  addProgrammeAttended,
  updateProgrammeAttended,
  deleteProgrammeAttended,
  addBookPublished,
  updateBookPublished,
  deleteBookPublished,
  addSeminarConference,
  updateSeminarConference,
  deleteSeminarConference,
  addJournalArticle,
  updateJournalArticle,
  deleteJournalArticle,
  addProject,
  updateProject,
  deleteProject,
  addBoardOfStudies,
  updateBoardOfStudies,
  deleteBoardOfStudies,
  addCountryVisited,
  updateCountryVisited,
  deleteCountryVisited,
  adminGetAllProfiles,
  adminUpdateProfile,
  adminGetProfile
} from '../controllers/facultyProfileController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/my-profile', protect, getOrCreateProfile);
router.get('/:id', protect, getProfileById);
router.get('/', protect, authorize('admin'), getAllProfiles);
router.put('/personal', protect, updatePersonalDetails);

router.post('/qualification', protect, addQualification);
router.put('/qualification/:qualId', protect, updateQualification);
router.delete('/qualification/:qualId', protect, deleteQualification);

router.post('/teaching-experience', protect, addTeachingExperience);
router.put('/teaching-experience/:expId', protect, updateTeachingExperience);
router.delete('/teaching-experience/:expId', protect, deleteTeachingExperience);

router.post('/position-college', protect, addPositionInCollege);
router.put('/position-college/:posId', protect, updatePositionInCollege);
router.delete('/position-college/:posId', protect, deletePositionInCollege);

router.post('/position-outside', protect, addPositionOutside);
router.put('/position-outside/:outsideId', protect, updatePositionOutside);
router.delete('/position-outside/:outsideId', protect, deletePositionOutside);

router.put('/specializations', protect, updateSpecializations);
router.put('/research-guidance', protect, updateResearchGuidance);

router.post('/programme', protect, addProgrammeAttended);
router.put('/programme/:progId', protect, updateProgrammeAttended);
router.delete('/programme/:progId', protect, deleteProgrammeAttended);

router.post('/book', protect, addBookPublished);
router.put('/book/:bookId', protect, updateBookPublished);
router.delete('/book/:bookId', protect, deleteBookPublished);

router.post('/seminar', protect, addSeminarConference);
router.put('/seminar/:semId', protect, updateSeminarConference);
router.delete('/seminar/:semId', protect, deleteSeminarConference);

router.post('/journal', protect, addJournalArticle);
router.put('/journal/:artId', protect, updateJournalArticle);
router.delete('/journal/:artId', protect, deleteJournalArticle);

router.post('/project', protect, addProject);
router.put('/project/:projId', protect, updateProject);
router.delete('/project/:projId', protect, deleteProject);

router.post('/board-studies', protect, addBoardOfStudies);
router.put('/board-studies/:bosId', protect, updateBoardOfStudies);
router.delete('/board-studies/:bosId', protect, deleteBoardOfStudies);

router.post('/country-visited', protect, addCountryVisited);
router.put('/country-visited/:cvId', protect, updateCountryVisited);
router.delete('/country-visited/:cvId', protect, deleteCountryVisited);

router.get('/admin/all', protect, authorize('admin'), adminGetAllProfiles);
router.get('/admin/:facultyId', protect, authorize('admin'), adminGetProfile);
router.put('/admin/:facultyId', protect, authorize('admin'), adminUpdateProfile);

export default router;