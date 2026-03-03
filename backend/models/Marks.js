import mongoose from 'mongoose';

const marksSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  academicYear: { type: String, required: true },
  courseType: { type: String, enum: ['UG', 'PG'], required: true },
  internal1: { type: Number, default: 0 },
  internal2: { type: Number, default: 0 },
  avg: { type: Number, default: 0 },
  assignment: { type: Number, default: 0 },
  attendance: { type: Number, default: 0 },
  seminar: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  external: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Marks', marksSchema);
