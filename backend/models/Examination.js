import mongoose from 'mongoose';

const examinationSchema = new mongoose.Schema({
  examName: { type: String, required: true },
  examType: { 
    type: String, 
    enum: ['Internal', 'External', 'Model', 'Semester'], 
    required: true 
  },
  examDate: { type: Date, required: true },
  description: { type: String },
  academicYear: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

examinationSchema.index({ examName: 1, academicYear: 1 }, { unique: true });

export default mongoose.model('Examination', examinationSchema);
