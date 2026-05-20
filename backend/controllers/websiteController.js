import Committee from '../models/Committee.js';
import Principal from '../models/Principal.js';
import Event from '../models/Event.js';
import Gallery from '../models/Gallery.js';
import Announcement from '../models/Announcement.js';
import PageContent from '../models/PageContent.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import FeeStructure from '../models/FeeStructure.js';
import AcademicDepartment from '../models/AcademicDepartment.js';
import Activity from '../models/Activity.js';
import IQAC from '../models/IQAC.js';
import NIRF from '../models/NIRF.js';
import Instruction from '../models/Instruction.js';
import Faculty from '../models/Faculty.js';
import OfficeMember from '../models/OfficeMember.js';
import CollegeActivity from '../models/CollegeActivity.js';
import ActivityGallery from '../models/ActivityGallery.js';

export const getWebsiteData = async (req, res) => {
  try {
    const committees = await Committee.find({ isActive: true });
    const principal = await Principal.findOne({ isActive: true });
    const events = await Event.find({ isActive: true }).sort({ date: -1 }).limit(10);
    const gallery = await Gallery.find({ isActive: true }).sort({ createdAt: -1 });
    const announcements = await Announcement.find({ isActive: true }).sort({ createdAt: -1 }).limit(5);
    const pages = await PageContent.find();
    
    // Get actual counts and list departments for debugging
    const [studentCount, facultyCount, departmentCount] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: { $in: ['faculty', 'hod'] }, isActive: true }),
      Department.countDocuments()
    ]);
    
    // Get all students to see what's in the database
    const allStudents = await User.find({ role: 'student', isActive: true }).select('name email registerNumber');
    const allDepartments = await Department.find().select('courseType course branch name');
    
    console.log('=== STATS DEBUG ===');
    console.log('Student Count:', studentCount);
    console.log('All Active Students:', allStudents.map(s => ({ name: s.name, email: s.email, regNo: s.registerNumber })));
    console.log('Faculty Count:', facultyCount);
    console.log('Department Count:', departmentCount);
    console.log('All Departments:', allDepartments.map(d => ({ name: d.name, branch: d.branch })));
    console.log('==================');
    
    res.json({
      committees,
      principal,
      events,
      gallery,
      announcements,
      pages: pages.reduce((acc, page) => {
        acc[page.page] = page.sections;
        return acc;
      }, {}),
      stats: {
        students: studentCount,
        faculty: facultyCount,
        departments: departmentCount
      }
    });
  } catch (error) {
    console.error('Error in getWebsiteData:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getPageContent = async (req, res) => {
  try {
    const { page } = req.params;
    let content = await PageContent.findOne({ page });
    if (!content) {
      content = await PageContent.create({ page, sections: {} });
    }
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePageContent = async (req, res) => {
  try {
    const { page } = req.params;
    const sections = req.body;
    const content = await PageContent.findOneAndUpdate(
      { page },
      { page, sections },
      { new: true, upsert: true }
    );
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePageContent = async (req, res) => {
  try {
    const { page } = req.params;
    await PageContent.findOneAndDelete({ page });
    await PageContent.create({ page, sections: {} });
    res.json({ message: 'Page content deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getHeaderFooter = async (req, res) => {
  try {
    let content = await PageContent.findOne({ page: 'header-footer' });
    if (!content) {
      content = await PageContent.create({ page: 'header-footer', header: {}, footer: {} });
    }
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateHeaderFooter = async (req, res) => {
  try {
    const { header, footer } = req.body;
    const content = await PageContent.findOneAndUpdate(
      { page: 'header-footer' },
      { page: 'header-footer', header, footer },
      { new: true, upsert: true }
    );
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCommittees = async (req, res) => {
  try {
    const committees = await Committee.find({ isActive: true });
    res.json(committees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCommittee = async (req, res) => {
  try {
    const committee = await Committee.create(req.body);
    res.status(201).json(committee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCommittee = async (req, res) => {
  try {
    const committee = await Committee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(committee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCommittee = async (req, res) => {
  try {
    await Committee.findByIdAndDelete(req.params.id);
    res.json({ message: 'Committee deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPrincipal = async (req, res) => {
  try {
    const principal = await Principal.findOne({ isActive: true });
    res.json(principal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOrUpdatePrincipal = async (req, res) => {
  try {
    const { _id, ...data } = req.body;
    const principal = await Principal.findOneAndUpdate(
      { isActive: true },
      data,
      { new: true, upsert: true }
    );
    res.json(principal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ isActive: true }).sort({ date: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createEvent = async (req, res) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getGallery = async (req, res) => {
  try {
    const gallery = await Gallery.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createGalleryItem = async (req, res) => {
  try {
    const item = await Gallery.create(req.body);
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteGalleryItem = async (req, res) => {
  try {
    await Gallery.findByIdAndDelete(req.params.id);
    res.json({ message: 'Gallery item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnnouncementById = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    res.json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAnnouncement = async (req, res) => {
  try {
    let { mediaType, mediaUrl } = req.body;
    
    if (mediaUrl && !mediaType) {
      const ext = mediaUrl.split('.').pop().toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        mediaType = 'image';
      } else if (ext === 'pdf') {
        mediaType = 'pdf';
      } else if (['mp4', 'webm', 'ogg'].includes(ext)) {
        mediaType = 'video';
      } else if (['doc', 'docx'].includes(ext)) {
        mediaType = 'document';
      }
    }
    
    const announcement = await Announcement.create({
      ...req.body,
      mediaType
    });
    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    let { mediaType, mediaUrl } = req.body;
    
    if (mediaUrl && !mediaType) {
      const ext = mediaUrl.split('.').pop().toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        mediaType = 'image';
      } else if (ext === 'pdf') {
        mediaType = 'pdf';
      } else if (['mp4', 'webm', 'ogg'].includes(ext)) {
        mediaType = 'video';
      } else if (['doc', 'docx'].includes(ext)) {
        mediaType = 'document';
      }
    }
    
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id, 
      { ...req.body, mediaType }, 
      { new: true }
    );
    res.json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWebsiteStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: { $in: ['faculty', 'hod'] } })
      .populate('department', 'branch courseType course')
      .select('name email phone photo designation role facultyDepartment')
      .sort({ facultyDepartment: 1, name: 1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWebsiteDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ courseType: 1, branch: 1 });
    const mappedDepartments = departments.map(dept => {
      // Create unique slug by including course if there are duplicates
      let slug = dept.branch.toLowerCase().replace(/\s+/g, '-');
      
      // Check if this branch name appears multiple times
      const duplicates = departments.filter(d => 
        d.branch.toLowerCase() === dept.branch.toLowerCase()
      );
      
      // If duplicates exist, append course to make slug unique
      if (duplicates.length > 1) {
        const courseSlug = dept.course.toLowerCase().replace(/\./g, '').replace(/\s+/g, '-');
        slug = `${slug}-${courseSlug}`;
      }
      
      return {
        _id: dept._id,
        courseType: dept.courseType,
        course: dept.course,
        branch: dept.branch,
        departmentCode: dept.departmentCode,
        slug: slug
      };
    });
    res.json(mappedDepartments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFeeStructures = async (req, res) => {
  try {
    const feeStructures = await FeeStructure.find({ isActive: true }).sort({ academicYear: -1 });
    res.json(feeStructures);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createFeeStructure = async (req, res) => {
  try {
    const feeStructure = await FeeStructure.create(req.body);
    res.status(201).json(feeStructure);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateFeeStructure = async (req, res) => {
  try {
    const feeStructure = await FeeStructure.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(feeStructure);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteFeeStructure = async (req, res) => {
  try {
    await FeeStructure.findByIdAndDelete(req.params.id);
    res.json({ message: 'Fee structure deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAcademicDepartments = async (req, res) => {
  try {
    const type = req.query.type;
    const filter = { isActive: true };
    if (type) filter.type = type;
    
    const departments = await AcademicDepartment.find(filter);
    
    const mappedDepartments = departments.map(dept => ({
      _id: dept._id,
      type: dept.type,
      name: dept.name,
      description: dept.description,
      overview: dept.overview,
      vision: dept.vision,
      mission: dept.mission
    }));
    
    res.json(mappedDepartments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAcademicDepartment = async (req, res) => {
  try {
    const department = await AcademicDepartment.findById(req.params.id);
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAcademicDepartment = async (req, res) => {
  try {
    const department = await AcademicDepartment.create(req.body);
    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAcademicDepartment = async (req, res) => {
  try {
    if (req.user.role === 'hod') {
      const userWithDept = await User.findById(req.user._id).populate('department');
      const hodDepartmentId = userWithDept.department?._id?.toString();
      const targetDepartmentId = req.params.id;
      
      if (!hodDepartmentId || hodDepartmentId !== targetDepartmentId) {
        return res.status(403).json({ message: 'You can only update your own department' });
      }
    }
    
    const department = await AcademicDepartment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAcademicDepartment = async (req, res) => {
  try {
    await AcademicDepartment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getActivities = async (req, res) => {
  try {
    const type = req.query.type;
    const filter = { isActive: true };
    if (type) filter.type = type;
    const activities = await Activity.find(filter).sort({ date: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createActivity = async (req, res) => {
  try {
    const activity = await Activity.create(req.body);
    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateActivity = async (req, res) => {
  try {
    const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteActivity = async (req, res) => {
  try {
    await Activity.findByIdAndDelete(req.params.id);
    res.json({ message: 'Activity deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getIQACData = async (req, res) => {
  try {
    const type = req.query.type;
    const filter = { isActive: true };
    if (type) filter.type = type;
    const iqacData = await IQAC.find(filter);
    res.json(iqacData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOrUpdateIQAC = async (req, res) => {
  try {
    const { type, _id, ...data } = req.body;
    const iqac = await IQAC.findOneAndUpdate(
      { type, isActive: true },
      { type, ...data },
      { new: true, upsert: true }
    );
    res.json(iqac);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getNIRFData = async (req, res) => {
  try {
    const nirf = await NIRF.findOne({ isActive: true });
    res.json(nirf);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOrUpdateNIRF = async (req, res) => {
  try {
    const nirf = await NIRF.findOneAndUpdate(
      { isActive: true },
      req.body,
      { new: true, upsert: true }
    );
    res.json(nirf);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getInstructions = async (req, res) => {
  try {
    const instructions = await Instruction.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(instructions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getInstructionById = async (req, res) => {
  try {
    const instruction = await Instruction.findById(req.params.id);
    if (!instruction) {
      return res.status(404).json({ message: 'Instruction not found' });
    }
    res.json(instruction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createInstruction = async (req, res) => {
  try {
    const instruction = await Instruction.create(req.body);
    res.status(201).json(instruction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateInstruction = async (req, res) => {
  try {
    const instruction = await Instruction.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(instruction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteInstruction = async (req, res) => {
  try {
    await Instruction.findByIdAndDelete(req.params.id);
    res.json({ message: 'Instruction deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWebsiteFaculty = async (req, res) => {
  try {
    const { department_type, class_name } = req.query;
    const query = { is_active: true };
    if (department_type) query.department_type = department_type;
    if (class_name) query.class_name = class_name;
    
    const faculty = await Faculty.find(query).sort({ class_name: 1, faculty_name: 1 });
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFacultyByClass = async (req, res) => {
  try {
    const { department_type } = req.params;
    const faculty = await Faculty.find({ department_type, is_active: true });
    
    const groupedByClass = faculty.reduce((acc, member) => {
      if (!acc[member.class_name]) {
        acc[member.class_name] = [];
      }
      acc[member.class_name].push(member);
      return acc;
    }, {});
    
    res.json(groupedByClass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllFaculty = async (req, res) => {
  try {
    const { department } = req.query;
    let query = {};
    
    if (department) {
      const deptLower = department.toLowerCase();
      query = {
        $or: [
          { faculty_name: { $regex: department, $options: 'i' } },
          { class_name: { $regex: department, $options: 'i' } }
        ]
      };
    }
    
    const faculty = await Faculty.find(query).sort({ department_type: 1, class_name: 1, faculty_name: 1 });
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStaffByDepartmentForAdmin = async (req, res) => {
  try {
    let { departmentName } = req.params;
    departmentName = decodeURIComponent(departmentName);
    
    const facultyMembers = await Faculty.find({
      $or: [
        { class_name: { $regex: departmentName, $options: 'i' } },
        { faculty_name: { $regex: departmentName, $options: 'i' } }
      ]
    }).sort({ role: 1, faculty_name: 1 });
    
    const userStaff = await User.find({
      role: { $in: ['faculty', 'hod'] }
    }).populate('department', 'branch').sort({ role: 1, name: 1 });
    
    const deptNameLower = departmentName.toLowerCase();
    
    const filteredUsers = userStaff.filter(user => {
      const userDept = (user.facultyDepartment || user.department?.branch || '').toLowerCase();
      const userName = (user.name || '').toLowerCase();
      
      if (!userDept && !userName) return false;
      
      const matchesDept = userDept.includes(deptNameLower) || 
                         deptNameLower.includes(userDept);
      const matchesName = userName.includes(deptNameLower) || 
                          deptNameLower.includes(userName);
      
      return matchesDept || matchesName;
    });
    
    res.json({
      faculty: facultyMembers,
      users: filteredUsers.length > 0 ? filteredUsers : userStaff
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.create(req.body);
    res.status(201).json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteFaculty = async (req, res) => {
  try {
    await Faculty.findByIdAndDelete(req.params.id);
    res.json({ message: 'Faculty deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleStaffWebsiteDisplay = async (req, res) => {
  try {
    const { id } = req.params;
    const { showOnWebsite } = req.body;
    
    const staff = await User.findById(id);
    if (!staff) {
      return res.status(404).json({ message: 'Staff not found' });
    }
    
    staff.displayOnWebsite = showOnWebsite;
    await staff.save();
    
    res.json({ message: 'Staff website display updated', staff });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// NEW CLEAN VERSION OF getDepartmentDetails
export const getDepartmentDetails = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('\n=== DEPARTMENT REQUEST ===');
    console.log('Requested slug/ID:', id);
    
    // Parse slug - could be "computer-science" or "computer-science-bsc"
    let searchTerm = id.replace(/-/g, ' ').trim();
    let courseFilter = null;
    
    // Check if slug ends with course type (bsc, msc, ba, ma)
    const courseMatch = id.match(/-(bsc|msc|ba|ma)$/i);
    if (courseMatch) {
      // Remove course suffix from search term
      searchTerm = id.replace(/-(bsc|msc|ba|ma)$/i, '').replace(/-/g, ' ').trim();
      // Format course for matching (e.g., "bsc" -> "B.Sc")
      const courseType = courseMatch[1].toUpperCase();
      courseFilter = courseType === 'BSC' ? 'B.Sc' : 
                     courseType === 'MSC' ? 'M.Sc' :
                     courseType === 'BA' ? 'B.A' : 'M.A';
    }
    
    console.log('Search term:', searchTerm);
    console.log('Course filter:', courseFilter);
    
    // Step 1: Find the department from admin panel (Department model)
    const query = {
      branch: { $regex: new RegExp(`^${searchTerm}$`, 'i') }
    };
    
    // If course filter exists, add it to query
    if (courseFilter) {
      query.course = courseFilter;
    }
    
    const adminDept = await Department.findOne(query);
    
    console.log('Found in Department model:', adminDept ? `${adminDept.branch} (${adminDept.course})` : 'NOT FOUND');
    
    if (!adminDept) {
      return res.status(404).json({ 
        message: 'Department not found',
        searchedFor: searchTerm
      });
    }
    
    // Step 2: Get or create AcademicDepartment for this department
    let academicDept = await AcademicDepartment.findOne({
      name: { $regex: new RegExp(`^${adminDept.branch}$`, 'i') }
    });
    
    if (!academicDept) {console.log('Creating AcademicDepartment for:', adminDept.branch);
      const deptType = (adminDept.courseType || 'UG').toUpperCase() === 'PG' ? 'Science' : 'Arts';
      academicDept = await AcademicDepartment.create({
        name: adminDept.branch,
        type: deptType,
        description: `Welcome to the Department of ${adminDept.branch}. We are committed to providing quality education and fostering academic excellence.`,
        isActive: true
      });
    }
    
    console.log('Academic Department:', academicDept.name);
    
    // Step 3: Find staff for this department
    const allStaff = await User.find({ 
      role: { $in: ['faculty', 'hod'] },
      isActive: true
    }).populate('department', 'branch');
    
    console.log('Total staff in DB:', allStaff.length);
    
    // Match staff by department name
    const deptNameLower = adminDept.branch.toLowerCase();
    const matchedStaff = allStaff.filter(s => {
      const staffDept = (s.facultyDepartment || s.department?.branch || '').toLowerCase();
      const matches = staffDept.includes(deptNameLower) || deptNameLower.includes(staffDept);
      if (matches) {
        console.log(`Matched staff: ${s.name} (${staffDept})`);
      }
      return matches;
    });
    
    const faculty = matchedStaff.filter(s => s.role === 'faculty');
    const hod = matchedStaff.find(s => s.role === 'hod') || null;
    
    console.log('Matched faculty:', faculty.length);
    console.log('HOD:', hod ? hod.name : 'None');
    
    // Step 4: Format staff data
    const formattedStaff = faculty.map(s => ({
      _id: s._id,
      name: s.name,
      designation: s.designation,
      department: s.facultyDepartment || s.department?.branch || '',
      photo: s.photo,
      email: s.email,
      phone: s.phone,
      qualification: s.qualifications?.[0]?.degree || ''
    }));
    
    const formattedHod = hod ? {
      _id: hod._id,
      name: hod.name,
      designation: hod.designation,
      department: hod.facultyDepartment || hod.department?.branch || '',
      photo: hod.photo,
      email: hod.email,
      phone: hod.phone,
      qualification: hod.qualifications?.[0]?.degree || ''
    } : null;
    
    // Step 5: Get gallery images
    const gallery = await Gallery.find({ 
      department_id: academicDept._id,
      isActive: true 
    }).sort({ createdAt: -1 });
    
    console.log('Gallery images:', gallery.length);
    console.log('========================\n');
    
    // Step 6: Return response
    res.json({
      department: {
        _id: academicDept._id,
        name: academicDept.name,
        type: academicDept.type,
        description: academicDept.description,
        overview: academicDept.overview,
        vision: academicDept.vision,
        mission: academicDept.mission,
        department_type: adminDept.courseType,
        department_course: adminDept.course,
        department_branch: adminDept.branch
      },
      staff: formattedStaff,
      hod: formattedHod,
      gallery
    });
    
  } catch (error) {
    console.error('Error in getDepartmentDetails:', error);
    res.status(500).json({ message: error.message });
  }
};


export const getDepartmentGallery = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const gallery = await Gallery.find({ 
      department_id: departmentId,
      isActive: true 
    }).sort({ createdAt: -1 });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createDepartmentGallery = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    if (req.user.role === 'hod') {
      const userWithDept = await User.findById(req.user._id).populate('department');
      const hodDepartmentId = userWithDept.department?._id?.toString();
      
      if (!hodDepartmentId || hodDepartmentId !== departmentId) {
        return res.status(403).json({ message: 'You can only add gallery to your own department' });
      }
    }
    
    const { title, description, image } = req.body;
    const galleryItem = await Gallery.create({
      title,
      description,
      image,
      department_id: departmentId,
      category: 'department',
      isActive: true
    });
    res.status(201).json(galleryItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createBulkDepartmentGallery = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    if (req.user.role === 'hod') {
      const userWithDept = await User.findById(req.user._id).populate('department');
      const hodDepartmentId = userWithDept.department?._id?.toString();
      
      if (!hodDepartmentId || hodDepartmentId !== departmentId) {
        return res.status(403).json({ message: 'You can only add gallery to your own department' });
      }
    }
    
    const { title, images } = req.body;
    
    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ message: 'Please provide at least one image' });
    }
    
    const galleryItems = await Promise.all(
      images.map(async (image) => {
        return await Gallery.create({
          title: title || '',
          description: '',
          image,
          department_id: departmentId,
          category: 'department',
          isActive: true
        });
      })
    );
    
    res.status(201).json(galleryItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDepartmentGallery = async (req, res) => {
  try {
    const galleryItem = await Gallery.findById(req.params.id);
    if (!galleryItem) {
      return res.status(404).json({ message: 'Gallery item not found' });
    }
    
    if (req.user.role === 'hod') {
      const userWithDept = await User.findById(req.user._id).populate('department');
      const hodDepartmentId = userWithDept.department?._id?.toString();
      const targetDepartmentId = galleryItem.department_id?.toString();
      
      if (!hodDepartmentId || hodDepartmentId !== targetDepartmentId) {
        return res.status(403).json({ message: 'You can only update gallery in your own department' });
      }
    }
    
    const updatedItem = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteDepartmentGallery = async (req, res) => {
  try {
    const galleryItem = await Gallery.findById(req.params.id);
    if (!galleryItem) {
      return res.status(404).json({ message: 'Gallery item not found' });
    }
    
    if (req.user.role === 'hod') {
      const userWithDept = await User.findById(req.user._id).populate('department');
      const hodDepartmentId = userWithDept.department?._id?.toString();
      const targetDepartmentId = galleryItem.department_id?.toString();
      
      if (!hodDepartmentId || hodDepartmentId !== targetDepartmentId) {
        return res.status(403).json({ message: 'You can only delete gallery from your own department' });
      }
    }
    
    await Gallery.findByIdAndDelete(req.params.id);
    res.json({ message: 'Gallery item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOfficeInfo = async (req, res) => {
  try {
    let content = await PageContent.findOne({ page: 'office' });
    if (!content) {
      content = await PageContent.create({ 
        page: 'office', 
        sections: {
          officeHours: {
            mondayFriday: '9:00 AM - 5:00 PM',
            saturday: '9:00 AM - 1:00 PM',
            sunday: 'Closed'
          },
          contact: {
            phone: '+91 1234567890',
            email: 'office@trinitycollege.edu',
            location: 'Admin Block, Ground Floor'
          }
        }
      });
    }
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOfficeInfo = async (req, res) => {
  try {
    const sections = req.body;
    const content = await PageContent.findOneAndUpdate(
      { page: 'office' },
      { page: 'office', sections },
      { new: true, upsert: true }
    );
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getInfrastructureInfo = async (req, res) => {
  try {
    const { type } = req.params;
    let content = await PageContent.findOne({ page: 'infrastructure' });
    
    const defaultData = {
      hostel: {
        title: 'Hostel Facility',
        description: 'Our college provides comfortable and safe hostel accommodation for both boys and girls.',
        boysHostel: ['Spacious rooms with attached bathrooms', '24/7 security and surveillance', 'Study rooms and recreation area', 'Wi-Fi connectivity', 'Mess facility with hygienic food'],
        girlsHostel: ['Safe and secure accommodation', 'Female warden and security', 'Recreation and common rooms', 'Wi-Fi connectivity', 'Mess facility with nutritious meals']
      },
      cafeteria: {
        title: 'Cafeteria',
        description: 'Our campus cafeteria provides a variety of healthy and delicious food options at affordable prices.',
        features: ['Hygienic Food', 'Flexible Timings', 'Affordable Prices']
      },
      transport: {
        title: 'Transport Facility',
        description: 'Our college provides bus transportation services covering various routes in and around the city.',
        routes: ['Extensive route network covering major areas', 'Regular bus services with fixed timings', 'GPS enabled buses for tracking', 'Experienced and licensed drivers'],
        safety: ['Well-maintained buses with safety features', 'Female attendants on girls routes', 'Emergency contact facility', 'Insurance coverage for all passengers']
      }
    };
    
    if (!content) {
      content = await PageContent.create({ page: 'infrastructure', sections: defaultData });
      res.json(type ? defaultData[type] : defaultData);
    } else if (type) {
      res.json(content.sections?.[type] || defaultData[type]);
    } else {
      res.json(content.sections || defaultData);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateInfrastructureInfo = async (req, res) => {
  try {
    const sections = req.body;
    const content = await PageContent.findOneAndUpdate(
      { page: 'infrastructure' },
      { page: 'infrastructure', sections },
      { new: true, upsert: true }
    );
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWebsiteFacultyMember = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await User.findOne({
      _id: id,
      role: { $in: ['faculty', 'hod'] },
      isActive: true
    })
      .populate('department', 'branch courseType course')
      .select(
        'name email phone photo designation role facultyDepartment department qualifications experienceInThisCollege experienceOtherCollege teachingExperiences areaOfSpecialization researchGuidance booksPublications journalArticles seminarsConferences projectsUndertaken displayOnWebsite'
      );

    if (!staff) {
      return res.status(404).json({ message: 'Faculty member not found' });
    }

    const qualifications = staff.qualifications || [];
    const highestQualification = qualifications.length > 0 ? qualifications[0] : null;
    const totalExperienceYears = (staff.experienceInThisCollege || 0) + (staff.experienceOtherCollege || 0);

    res.json({
      _id: staff._id,
      name: staff.name,
      designation: staff.designation,
      role: staff.role,
      department: staff.facultyDepartment || staff.department?.branch || '',
      departmentDetails: staff.department || null,
      photo: staff.photo,
      email: staff.email,
      phone: staff.phone,
      highestQualification,
      qualifications,
      experience: {
        inCollege: staff.experienceInThisCollege || 0,
        otherCollege: staff.experienceOtherCollege || 0,
        total: totalExperienceYears,
        teachingExperiences: staff.teachingExperiences || []
      },
      research: {
        areas: staff.areaOfSpecialization || [],
        guidance: staff.researchGuidance || null,
        booksPublications: staff.booksPublications || [],
        journalArticles: staff.journalArticles || [],
        seminarsConferences: staff.seminarsConferences || [],
        projectsUndertaken: staff.projectsUndertaken || []
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWebsiteStaffForPublic = async (req, res) => {
  try {
    const { department } = req.query;
    
    // Get all faculty and HOD who are active - show all staff
    const filter = { 
      role: { $in: ['faculty', 'hod'] },
      isActive: true
    };
    
    const staff = await User.find(filter)
      .populate('department', 'branch')
      .select('name designation photo email phone qualifications facultyDepartment displayOnWebsite role')
      .sort({ facultyDepartment: 1, designation: 1 });
    
    // Show all staff without filtering
    let filteredStaff = staff;
    
    if (department) {
      const deptLower = department.toLowerCase();
      filteredStaff = filteredStaff.filter(s => {
        const sDept = (s.facultyDepartment || s.department?.branch || '').toLowerCase();
        return sDept.includes(deptLower);
      });
    }
    
    const formattedStaff = filteredStaff.map(s => {
      const quals = s.qualifications || [];
      const highestQual = quals.length > 0 ? quals[0].degree || '' : '';
      return {
        _id: s._id,
        name: s.name,
        designation: s.designation,
        role: s.role,
        department: s.facultyDepartment || s.department?.branch || '',
        departmentId: s.department?._id,
        photo: s.photo,
        email: s.email,
        phone: s.phone,
        qualification: highestQual,
        qualifications: quals
      };
    });
    
    res.json(formattedStaff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWebsiteStaffByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    
    const staff = await User.find({ 
      displayOnWebsite: true,
      role: { $in: ['faculty', 'hod'] },
      isActive: true,
      $or: [
        { facultyDepartment: { $regex: new RegExp(department, 'i') } },
        { department: department }
      ]
    })
      .populate('department', 'branch')
      .select('name designation photo email phone qualifications facultyDepartment')
      .sort({ designation: 1 });
    
    const formattedStaff = staff.map(s => {
      const quals = s.qualifications || [];
      const highestQual = quals.length > 0 ? quals[0].degree || '' : '';
      return {
        _id: s._id,
        name: s.name,
        designation: s.designation,
        department: s.facultyDepartment || s.department?.branch || '',
        departmentId: s.department?._id,
        photo: s.photo,
        email: s.email,
        phone: s.phone,
        qualification: highestQual,
        qualifications: quals
      };
    });
    
    res.json(formattedStaff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOfficeMembers = async (req, res) => {
  try {
    const members = await OfficeMember.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(members);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOfficeMember = async (req, res) => {
  try {
    const member = await OfficeMember.create(req.body);
    res.status(201).json(member);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOfficeMember = async (req, res) => {
  try {
    const member = await OfficeMember.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(member);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteOfficeMember = async (req, res) => {
  try {
    await OfficeMember.findByIdAndDelete(req.params.id);
    res.json({ message: 'Office member deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCollegeActivities = async (req, res) => {
  try {
    const { activity_name } = req.query;
    const filter = { isActive: true };
    if (activity_name) filter.activity_name = activity_name;
    
    const activities = await CollegeActivity.find(filter).sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getActivityByName = async (req, res) => {
  try {
    const { activityName } = req.params;
    
    const activities = await CollegeActivity.find({ 
      activity_name: activityName.toUpperCase(),
      isActive: true 
    }).sort({ createdAt: -1 });
    
    const aboutData = activities.find(a => a.about?.title) || null;
    const activityItems = activities.filter(a => !a.about?.title);
    
    res.json({
      activityName: activityName.toUpperCase(),
      about: aboutData?.about || {
        title: '',
        description: '',
        purpose: '',
        objectives: '',
        unitDescription: ''
      },
      activities: activityItems
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveActivityAbout = async (req, res) => {
  try {
    const { activityName } = req.params;
    const { about } = req.body;
    
    let existingAbout = await CollegeActivity.findOne({ 
      activity_name: activityName.toUpperCase(),
      'about.title': { $exists: true, $ne: '' }
    });
    
    if (existingAbout) {
      existingAbout.about = about;
      await existingAbout.save();
      res.json(existingAbout);
    } else {
      const activity = await CollegeActivity.create({
        activity_name: activityName.toUpperCase(),
        title: `${activityName.toUpperCase()} About`,
        about: about
      });
      res.status(201).json(activity);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCollegeActivity = async (req, res) => {
  try {
    const activity = await CollegeActivity.findById(req.params.id);
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCollegeActivity = async (req, res) => {
  try {
    const activity = await CollegeActivity.create(req.body);
    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCollegeActivity = async (req, res) => {
  try {
    const activity = await CollegeActivity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCollegeActivity = async (req, res) => {
  try {
    await CollegeActivity.findByIdAndDelete(req.params.id);
    await ActivityGallery.deleteMany({ activity_id: req.params.id });
    res.json({ message: 'Activity deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getActivityGallery = async (req, res) => {
  try {
    const { activity_id, activity_name } = req.query;
    const filter = { isActive: true };
    if (activity_id) filter.activity_id = activity_id;
    if (activity_name) filter.activity_name = activity_name.toUpperCase();
    
    const gallery = await ActivityGallery.find(filter).sort({ createdAt: -1 });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createActivityGallery = async (req, res) => {
  try {
    const gallery = await ActivityGallery.create(req.body);
    res.status(201).json(gallery);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateActivityGallery = async (req, res) => {
  try {
    const gallery = await ActivityGallery.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteActivityGallery = async (req, res) => {
  try {
    await ActivityGallery.findByIdAndDelete(req.params.id);
    res.json({ message: 'Gallery item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

