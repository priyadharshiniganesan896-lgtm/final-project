import mongoose from 'mongoose';

const hodAnnouncementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  mediaUrl: { type: String },
  mediaType: { type: String, enum: ['image', 'pdf', 'video', null], default: null },
  linkUrl: { type: String },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdByName: { type: String }
}, { timestamps: true });

hodAnnouncementSchema.index({ createdAt: -1 });

export default mongoose.model('HODAnnouncement', hodAnnouncementSchema);
