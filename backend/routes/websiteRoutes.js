import express from 'express';
import { 
  getWebsiteData, 
  getPageContent, 
  updatePageContent,
  deletePageContent,
  getHeaderFooter,
  updateHeaderFooter,
  getCommittees, 
  createCommittee, 
  updateCommittee, 
  deleteCommittee,
  getPrincipal,
  createOrUpdatePrincipal,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getGallery,
  createGalleryItem,
  deleteGalleryItem,
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getWebsiteStaff,
  getWebsiteDepartments,
  getFeeStructures,
  createFeeStructure,
  updateFeeStructure,
  deleteFeeStructure,
  getAcademicDepartments,
  getAcademicDepartment,
  createAcademicDepartment,
  updateAcademicDepartment,
  deleteAcademicDepartment,
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  getIQACData,
  createOrUpdateIQAC,
  getNIRFData,
  createOrUpdateNIRF,
  getInstructions,
  getInstructionById,
  createInstruction,
  updateInstruction,
  deleteInstruction,
  getOfficeInfo,
  updateOfficeInfo,
  getInfrastructureInfo,
  updateInfrastructureInfo,
  getWebsiteStaffForPublic,
  getWebsiteStaffByDepartment,
  getOfficeMembers,
  createOfficeMember,
  updateOfficeMember,
  deleteOfficeMember,
  getAllFaculty,
  getWebsiteFacultyMember,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  getStaffByDepartmentForAdmin,
  getDepartmentDetails,
  getDepartmentGallery,
  createDepartmentGallery,
  createBulkDepartmentGallery,
  updateDepartmentGallery,
  deleteDepartmentGallery,
  getFacultyByClass,
  getCollegeActivities,
  getCollegeActivity,
  getActivityByName,
  saveActivityAbout,
  createCollegeActivity,
  updateCollegeActivity,
  deleteCollegeActivity,
  getActivityGallery,
  createActivityGallery,
  updateActivityGallery,
  deleteActivityGallery,
  toggleStaffWebsiteDisplay
} from '../controllers/websiteController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/data', getWebsiteData);

router.get('/page/:page', getPageContent);
router.put('/page/:page', protect, authorize('admin'), updatePageContent);
router.delete('/page/:page', protect, authorize('admin'), deletePageContent);

router.get('/header-footer', getHeaderFooter);
router.post('/header-footer', protect, authorize('admin'), updateHeaderFooter);

router.get('/committees', getCommittees);
router.post('/committees', protect, authorize('admin'), createCommittee);
router.put('/committees/:id', protect, authorize('admin'), updateCommittee);
router.delete('/committees/:id', protect, authorize('admin'), deleteCommittee);

router.get('/principal', getPrincipal);
router.post('/principal', protect, authorize('admin'), createOrUpdatePrincipal);

router.get('/events', getEvents);
router.post('/events', protect, authorize('admin'), createEvent);
router.put('/events/:id', protect, authorize('admin'), updateEvent);
router.delete('/events/:id', protect, authorize('admin'), deleteEvent);

router.get('/gallery', getGallery);
router.post('/gallery', protect, authorize('admin'), createGalleryItem);
router.delete('/gallery/:id', protect, authorize('admin'), deleteGalleryItem);

router.get('/announcements', getAnnouncements);
router.get('/announcements/:id', getAnnouncementById);
router.post('/announcements', protect, authorize('admin'), createAnnouncement);
router.put('/announcements/:id', protect, authorize('admin'), updateAnnouncement);
router.delete('/announcements/:id', protect, authorize('admin'), deleteAnnouncement);

router.get('/staff', getWebsiteStaff);
router.get('/departments', getWebsiteDepartments);

router.get('/fee-structure', getFeeStructures);
router.post('/fee-structure', protect, authorize('admin'), createFeeStructure);
router.put('/fee-structure/:id', protect, authorize('admin'), updateFeeStructure);
router.delete('/fee-structure/:id', protect, authorize('admin'), deleteFeeStructure);

router.get('/academic-departments', getAcademicDepartments);
router.get('/academic-departments/:id', getAcademicDepartment);
router.post('/academic-departments', protect, authorize('admin'), createAcademicDepartment);
router.put('/academic-departments/:id', protect, authorize('admin', 'hod'), updateAcademicDepartment);
router.delete('/academic-departments/:id', protect, authorize('admin'), deleteAcademicDepartment);

router.get('/activities', getActivities);
router.post('/activities', protect, authorize('admin'), createActivity);
router.put('/activities/:id', protect, authorize('admin'), updateActivity);
router.delete('/activities/:id', protect, authorize('admin'), deleteActivity);

router.get('/iqac', getIQACData);
router.post('/iqac', protect, authorize('admin'), createOrUpdateIQAC);

router.get('/nirf', getNIRFData);
router.post('/nirf', protect, authorize('admin'), createOrUpdateNIRF);

router.get('/instructions', getInstructions);
router.get('/instructions/:id', getInstructionById);
router.post('/instructions', protect, authorize('admin'), createInstruction);
router.put('/instructions/:id', protect, authorize('admin'), updateInstruction);
router.delete('/instructions/:id', protect, authorize('admin'), deleteInstruction);

router.get('/staff-for-website', getWebsiteStaffForPublic);
router.get('/staff-for-website/:department', getWebsiteStaffByDepartment);

router.get('/office', getOfficeInfo);
router.post('/office', protect, authorize('admin'), updateOfficeInfo);

router.get('/infrastructure/:type', getInfrastructureInfo);
router.post('/infrastructure', protect, authorize('admin'), updateInfrastructureInfo);

router.get('/office-members', getOfficeMembers);
router.post('/office-members', protect, authorize('admin'), createOfficeMember);
router.put('/office-members/:id', protect, authorize('admin'), updateOfficeMember);
router.delete('/office-members/:id', protect, authorize('admin'), deleteOfficeMember);

router.get('/faculty-all', getAllFaculty);
router.get('/faculty/:id', getWebsiteFacultyMember);
router.get('/faculty', getFacultyByClass);
router.get('/staff-by-department/:departmentName', getStaffByDepartmentForAdmin);
router.post('/faculty', protect, authorize('admin'), createFaculty);
router.put('/faculty/:id', protect, authorize('admin'), updateFaculty);
router.delete('/faculty/:id', protect, authorize('admin'), deleteFaculty);

router.put('/staff/:id/website-display', protect, authorize('admin', 'hod'), toggleStaffWebsiteDisplay);

router.get('/department-details/:id', getDepartmentDetails);
router.get('/department-gallery/:departmentId', getDepartmentGallery);
router.post('/department-gallery/:departmentId/bulk', protect, authorize('admin', 'hod'), createBulkDepartmentGallery);
router.post('/department-gallery/:departmentId', protect, authorize('admin', 'hod'), createDepartmentGallery);
router.put('/department-gallery/:id', protect, authorize('admin', 'hod'), updateDepartmentGallery);
router.delete('/department-gallery/:id', protect, authorize('admin', 'hod'), deleteDepartmentGallery);

router.get('/activity/:activityName', getActivityByName);
router.post('/activity/:activityName/about', protect, authorize('admin'), saveActivityAbout);
router.get('/college-activities', getCollegeActivities);
router.get('/college-activities/:id', getCollegeActivity);
router.post('/college-activities', protect, authorize('admin', 'hod'), createCollegeActivity);
router.put('/college-activities/:id', protect, authorize('admin', 'hod'), updateCollegeActivity);
router.delete('/college-activities/:id', protect, authorize('admin', 'hod'), deleteCollegeActivity);

router.get('/activity-gallery', getActivityGallery);
router.post('/activity-gallery', protect, authorize('admin'), createActivityGallery);
router.put('/activity-gallery/:id', protect, authorize('admin'), updateActivityGallery);
router.delete('/activity-gallery/:id', protect, authorize('admin'), deleteActivityGallery);

export default router;
