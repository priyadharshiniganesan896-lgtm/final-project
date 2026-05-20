import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  date: { type: Date, default: Date.now },
  mediaUrl: { type: String },
  mediaType: { type: String, enum: ['image', 'video', 'pdf', 'document'], default: 'image' },
  linkUrl: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Announcement', announcementSchema);
