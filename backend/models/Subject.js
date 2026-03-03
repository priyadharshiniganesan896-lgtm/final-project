import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  courseType: { type: String, enum: ['UG', 'PG'], required: true },
  year: { type: Number, required: true }
}, { timestamps: true });

subjectSchema.index({ subjectCode: 1, department: 1 }, { unique: true });

export default mongoose.model('Subject', subjectSchema);
