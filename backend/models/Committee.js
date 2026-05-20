import mongoose from 'mongoose';

const committeeMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String, required: true },
  role: { type: String, required: true },
  photo: { type: String }
});

const committeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  members: [committeeMemberSchema],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Committee', committeeSchema);
