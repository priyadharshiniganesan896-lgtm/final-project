import mongoose from 'mongoose';

const collegeActivitySchema = new mongoose.Schema({
  activity_name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  about: {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    purpose: { type: String, default: '' },
    objectives: { type: String, default: '' },
    unitDescription: { type: String, default: '' }
  },
  title: {
    type: String,
    required: true
  },
  content: {
    type: String
  },
  eventDate: {
    type: Date
  },
  file_url: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  activityGroup_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ActivityGroup',
    default: null
  }
}, { timestamps: true });

const CollegeActivity = mongoose.model('CollegeActivity', collegeActivitySchema);

export default CollegeActivity;
