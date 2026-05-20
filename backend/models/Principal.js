import mongoose from 'mongoose';

const principalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  qualification: { type: String },
  message: { type: String },
  photo: { type: String },
  email: { type: String },
  phone: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Principal', principalSchema);
