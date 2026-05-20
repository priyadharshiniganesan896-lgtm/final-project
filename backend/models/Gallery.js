import mongoose from 'mongoose';

const gallerySchema = new mongoose.Schema({
  title: { type: String },
  description: { type: String },
  image: { type: String, required: true },
  category: { type: String, default: 'general' },
  department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicDepartment', default: null },
  activityGroup_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ActivityGroup', default: null },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Gallery', gallerySchema);
