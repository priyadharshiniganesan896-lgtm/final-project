import mongoose from 'mongoose';

const alumniSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  batch: { type: String },
  department: { type: String, required: true },
  course: { type: String, required: true },
  address: { type: String },
  presentStatus: { 
    type: String, 
    enum: ['Higher Studies', 'Working', 'Homemaker', 'Yet to be Placed', 'Entrepreneur']
  },
  degreeName: { type: String },
  collegeUniversity: { type: String },
  currentCompany: { type: String },
  designation: { type: String },
  workLocation: { type: String },
  businessName: { type: String },
  businessType: { type: String },
  businessLocation: { type: String },
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Alumni', alumniSchema);
