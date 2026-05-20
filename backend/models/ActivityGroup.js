import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String },
  role: { type: String },
  email: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { _id: true });

const activityGroupSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  members: [memberSchema],
  about: {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    mission: { type: String, default: '' },
    vision: { type: String, default: '' },
    objective: { type: String, default: '' }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('ActivityGroup', activityGroupSchema);
