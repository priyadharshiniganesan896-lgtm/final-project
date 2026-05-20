import mongoose from 'mongoose';

const marksSchema = new mongoose.Schema({
  student: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Student', 
    required: true 
  },
  subject: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Subject', 
    required: true 
  },
  exam: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Examination' 
  },
  examName: { 
    type: String, 
    required: true 
  },
  faculty: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  academicYear: { 
    type: String, 
    required: true 
  },
  courseType: { 
    type: String, 
    enum: ['UG', 'PG'], 
    required: true 
  },
  internalMarks: { 
    type: mongoose.Schema.Types.Mixed, 
    default: 0 
  },
  externalMarks: { 
    type: mongoose.Schema.Types.Mixed, 
    default: 0 
  },
  totalMarks: { 
    type: mongoose.Schema.Types.Mixed, 
    default: 0 
  },
  status: { 
    type: String, 
    enum: ['present', 'absent'], 
    default: 'present' 
  }
}, { timestamps: true });

marksSchema.index({ student: 1, subject: 1, examName: 1, academicYear: 1 });

export default mongoose.model('Marks', marksSchema);
