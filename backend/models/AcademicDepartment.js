import mongoose from 'mongoose';

const facultyMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String },
  qualification: { type: String },
  photo: { type: String },
  email: { type: String },
  specialization: { type: String }
});

const courseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  level: { type: String, enum: ['UG', 'PG'], required: true },
  duration: { type: String },
  seats: { type: Number }
});

const academicDepartmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Arts', 'Science'], required: true },
  description: { type: String },
  overview: { type: String },
  vision: { type: String },
  mission: { type: String },
  faculty: [facultyMemberSchema],
  courses: [courseSchema],
  gallery: [{ type: String }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('AcademicDepartment', academicDepartmentSchema);
