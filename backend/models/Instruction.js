import mongoose from 'mongoose';

const instructionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  content: { type: String },
  category: { type: String, default: 'general' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Instruction', instructionSchema);
