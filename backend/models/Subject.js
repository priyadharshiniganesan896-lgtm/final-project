import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  course: { type: String, enum: ['UG', 'PG'], required: true },
  year: { type: Number, required: true },
  semester: { type: Number, required: true },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  academicYear: { type: String, default: '2025-2026' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

subjectSchema.index({ subjectCode: 1, department: 1, course: 1, year: 1, semester: 1 }, { unique: true });

export default mongoose.model('Subject', subjectSchema);
