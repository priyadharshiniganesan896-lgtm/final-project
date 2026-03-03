import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  courseType: { type: String, required: true },
  course: { type: String, required: true },
  branch: { type: String, required: true },
  departmentCode: { type: String, required: true },
  departmentNumber: { type: String, required: true, unique: true }
}, { timestamps: true });

export default mongoose.model('Department', departmentSchema);
