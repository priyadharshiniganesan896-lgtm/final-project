import ActivityGroup from '../models/ActivityGroup.js';
import User from '../models/User.js';
import ActivityStudent from '../models/ActivityStudent.js';
import CollegeActivity from '../models/CollegeActivity.js';
import Gallery from '../models/Gallery.js';
import { sendActivityAdminCredentials } from '../utils/email.js';

// --- Activity Group Management ---

export const createActivityGroup = async (req, res) => {
  try {
    const { name, description, members, about } = req.body;

    const group = await ActivityGroup.create({
      name,
      description,
      members,
      about
    });

    let emailStatus = null;

    if (members && members.length > 0) {
      for (let i = 0; i < members.length; i++) {
        const member = members[i];
        if (member.role === 'Admin' && member.email) {
          let user = await User.findOne({ email: member.email });
          if (!user) {
            const tempPassword = Math.random().toString(36).slice(-8);
            user = await User.create({
              userId: `ACT_${Math.floor(1000 + Math.random() * 9000)}`,
              name: member.name,
              email: member.email,
              password: tempPassword,
              role: 'activity_admin',
              managedActivity: group._id
            });

            const emailRes = await sendActivityAdminCredentials({
              name: member.name,
              email: member.email,
              password: tempPassword,
              activityName: group.name
            });
            
            if (emailRes.success) {
                if (emailStatus !== false) emailStatus = true;
            } else {
                emailStatus = false;
            }
          } else {
            if (emailStatus === null) emailStatus = 'exists';
          }
          group.members[i].userId = user._id;
        }
      }
      await group.save();
    }

    res.status(201).json({ ...group.toObject(), emailStatus });
  } catch (error) {
    if (error.code === 11000) {
        return res.status(400).json({ message: 'An activity with this name already exists' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const getActivityGroups = async (req, res) => {
  try {
    const groups = await ActivityGroup.find().sort({ name: 1 });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getActivityGroupById = async (req, res) => {
  try {
    const { id } = req.params;
    let group;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      group = await ActivityGroup.findById(id).lean();
    } else {
      group = await ActivityGroup.findOne({ name: { $regex: new RegExp(`^${id}$`, 'i') } }).lean();
    }

    if (!group) return res.status(404).json({ message: 'Group not found' });

    const events = await CollegeActivity.find({ activityGroup_id: group._id }).sort({ createdAt: -1 });
    const galleryImages = await Gallery.find({ activityGroup_id: group._id }).sort({ createdAt: -1 });

    group.events = events;
    group.gallery = galleryImages;

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateActivityGroup = async (req, res) => {
  try {
    const { name, description, members, about } = req.body;
    
    let group = await ActivityGroup.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Activity Group not found' });

    group.name = name || group.name;
    group.description = description !== undefined ? description : group.description;
    group.about = about || group.about;
    group.members = members || group.members;

    let emailStatus = null;

    if (group.members && group.members.length > 0) {
      for (let i = 0; i < group.members.length; i++) {
        const member = group.members[i];
        if (member.role === 'Admin' && member.email) {
          let user = await User.findOne({ email: member.email });
          if (!user) {
            const tempPassword = Math.random().toString(36).slice(-8);
            user = await User.create({
              userId: `ACT_${Math.floor(1000 + Math.random() * 9000)}`,
              name: member.name,
              email: member.email,
              password: tempPassword,
              role: 'activity_admin',
              managedActivity: group._id
            });

            const emailRes = await sendActivityAdminCredentials({
              name: member.name,
              email: member.email,
              password: tempPassword,
              activityName: group.name
            });
            
            if (emailRes.success) {
                if (emailStatus !== false) emailStatus = true;
            } else {
                emailStatus = false;
            }
          } else {
            if (emailStatus === null) emailStatus = 'exists';
          }
          group.members[i].userId = user._id;
        }
      }
    }

    await group.save();
    
    res.json({ ...group.toObject(), emailStatus });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteActivityGroup = async (req, res) => {
  try {
    await ActivityGroup.findByIdAndDelete(req.params.id);
    // Optionally delete users managed by this activity
    await User.deleteMany({ managedActivity: req.params.id, role: 'activity_admin' });
    await ActivityStudent.deleteMany({ activityGroup: req.params.id });
    res.json({ message: 'Activity Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Sub-Admin Dashboard Specific APIs ---

export const getMyDashboardData = async (req, res) => {
  try {
    if (req.user.role !== 'activity_admin' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized access' });
    }
    
    // If Admin is viewing, they need to pass group ID. If activity_admin, use their managedActivity.
    const groupId = req.user.role === 'activity_admin' ? req.user.managedActivity : req.params.groupId;
    
    if (!groupId) return res.status(400).json({ message: 'No Activity Group assigned' });

    const group = await ActivityGroup.findById(groupId).lean();
    if (!group) return res.status(404).json({ message: 'Activity Group not found' });

    const studentsCount = await ActivityStudent.countDocuments({ activityGroup: groupId, isActive: true });
    
    const events = await CollegeActivity.find({ activityGroup_id: groupId }).sort({ createdAt: -1 });
    const galleryImages = await Gallery.find({ activityGroup_id: groupId }).sort({ createdAt: -1 });
    
    group.events = events;
    group.gallery = galleryImages;

    res.json({ activityGroup: group, studentsCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMyAboutSection = async (req, res) => {
  try {
    if (req.user.role !== 'activity_admin' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized access' });
    }
    
    const groupId = req.user.role === 'activity_admin' ? req.user.managedActivity : req.params.groupId;
    const { about } = req.body;

    const group = await ActivityGroup.findByIdAndUpdate(
      groupId,
      { about },
      { new: true }
    );

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// --- Activity Students Management ---

export const addActivityStudent = async (req, res) => {
  try {
    const groupId = req.user.role === 'activity_admin' ? req.user.managedActivity : req.params.groupId;
    const student = await ActivityStudent.create({
      ...req.body,
      activityGroup: groupId
    });
    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getActivityStudents = async (req, res) => {
  try {
    const groupId = req.user.role === 'activity_admin' ? req.user.managedActivity : req.params.groupId;
    const { academicYear, department, searchName } = req.query;
    
    let filter = { activityGroup: groupId, isActive: true };
    
    if (academicYear) filter.academicYearOfJoining = academicYear;
    if (department) filter.department = department;
    if (searchName) filter.name = { $regex: searchName, $options: 'i' };

    const students = await ActivityStudent.find(filter).sort({ name: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateActivityStudent = async (req, res) => {
  try {
    const student = await ActivityStudent.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteActivityStudent = async (req, res) => {
  try {
    await ActivityStudent.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Sub-Admin Events & Gallery ---

export const addMyEvent = async (req, res) => {
  try {
    const groupId = req.user.role === 'activity_admin' ? req.user.managedActivity : req.body.groupId;
    const group = await ActivityGroup.findById(groupId);
    const event = await CollegeActivity.create({
      ...req.body,
      activityGroup_id: groupId,
      activity_name: group.name
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMyEvent = async (req, res) => {
  try {
    await CollegeActivity.findByIdAndDelete(req.params.eventId);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addMyGalleryImage = async (req, res) => {
  try {
    const groupId = req.user.role === 'activity_admin' ? req.user.managedActivity : req.body.groupId;
    const group = await ActivityGroup.findById(groupId);
    const image = await Gallery.create({
      ...req.body,
      activityGroup_id: groupId,
      category: group.name
    });
    res.status(201).json(image);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMyGalleryImage = async (req, res) => {
  try {
    await Gallery.findByIdAndDelete(req.params.imageId);
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
