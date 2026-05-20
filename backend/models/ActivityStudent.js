import mongoose from 'mongoose';

const activityStudentSchema = new mongoose.Schema({
  activityGroup: { type: mongoose.Schema.Types.ObjectId, ref: 'ActivityGroup', required: true },
  academicYearOfJoining: { type: String, required: true },
  registerNumber: { type: String, required: true },
  name: { type: String, required: true },
  department: { type: String, required: true },
  yearOfStudy: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('ActivityStudent', activityStudentSchema);
