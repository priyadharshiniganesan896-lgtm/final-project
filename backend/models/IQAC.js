import mongoose from 'mongoose';

const iqacMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String, required: true },
  role: { type: String },
  photo: { type: String },
  email: { type: String },
  phone: { type: String }
});

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  fileUrl: { type: String, required: true },
  type: { type: String },
  year: { type: String }
});

const iqacSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['iqac_members', 'aishe', 'aishe_members', 'rusa'],
    required: true 
  },
  description: { type: String },
  members: [iqacMemberSchema],
  documents: [documentSchema],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('IQAC', iqacSchema);
