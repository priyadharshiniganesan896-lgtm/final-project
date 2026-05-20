import mongoose from 'mongoose';

const eLinkSchema = new mongoose.Schema({
  title: { type: String, required: true },
  linkUrl: { type: String, required: true },
  description: { type: String, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('ELink', eLinkSchema);
