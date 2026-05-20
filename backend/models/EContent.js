import mongoose from 'mongoose';

const eContentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  mediaUrl: { type: String },
  mediaType: { 
    type: String, 
    enum: ['pdf', 'image', 'video', 'link'],
    default: 'link'
  },
  description: { type: String },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  academicYear: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('EContent', eContentSchema);
