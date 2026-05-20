import mongoose from 'mongoose';

const facultySchema = new mongoose.Schema({
  faculty_name: { type: String, required: true },
  designation: { type: String, required: true },
  role: { type: String, enum: ['Staff', 'HOD'], default: 'Staff' },
  department_type: { type: String, enum: ['Arts', 'Science'], required: true },
  class_name: { type: String, required: true },
  subject: { type: String, required: true },
  photo: { type: String },
  qualification: { type: String },
  experience: { type: String },
  email: { type: String },
  phone: { type: String },
  is_active: { type: Boolean, default: true },
  showOnWebsite: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Faculty', facultySchema);
