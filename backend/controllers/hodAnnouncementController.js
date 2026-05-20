import HODAnnouncement from '../models/HODAnnouncement.js';

export const createAnnouncement = async (req, res) => {
  try {
    const { title, content, department, linkUrl } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    let mediaUrl = null;
    let mediaType = null;

    if (req.file) {
      mediaUrl = `/uploads/${req.file.filename}`;
      const ext = req.file.originalname.split('.').pop().toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        mediaType = 'image';
      } else if (ext === 'pdf') {
        mediaType = 'pdf';
      } else if (['mp4', 'webm', 'ogg'].includes(ext)) {
        mediaType = 'video';
      }
    }

    const announcement = new HODAnnouncement({
      title,
      content,
      mediaUrl,
      mediaType,
      linkUrl: linkUrl || null,
      department: department || null,
      createdBy: req.user?._id,
      createdByName: req.user?.name
    });

    await announcement.save();
    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnnouncements = async (req, res) => {
  try {
    const { department, limit = 50 } = req.query;
    
    const query = {};
    if (department) {
      query.department = department;
    }

    const announcements = await HODAnnouncement.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('department', 'branch')
      .populate('createdBy', 'name email');

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnnouncementById = async (req, res) => {
  try {
    const announcement = await HODAnnouncement.findById(req.params.id)
      .populate('department', 'branch')
      .populate('createdBy', 'name email');

    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    res.json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const { title, content, department, linkUrl } = req.body;
    
    const announcement = await HODAnnouncement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    let mediaUrl = announcement.mediaUrl;
    let mediaType = announcement.mediaType;

    if (req.file) {
      mediaUrl = `/uploads/${req.file.filename}`;
      const ext = req.file.originalname.split('.').pop().toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        mediaType = 'image';
      } else if (ext === 'pdf') {
        mediaType = 'pdf';
      } else if (['mp4', 'webm', 'ogg'].includes(ext)) {
        mediaType = 'video';
      }
    }

    announcement.title = title || announcement.title;
    announcement.content = content || announcement.content;
    announcement.department = department || announcement.department;
    announcement.linkUrl = linkUrl !== undefined ? linkUrl : announcement.linkUrl;
    announcement.mediaUrl = mediaUrl;
    announcement.mediaType = mediaType;

    await announcement.save();
    res.json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await HODAnnouncement.findByIdAndDelete(req.params.id);
    
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
