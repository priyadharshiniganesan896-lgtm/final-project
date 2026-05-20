import mongoose from 'mongoose';

const classTimetableSchema = new mongoose.Schema({
  courseType: {
    type: String,
    enum: ['UG', 'PG'],
    required: true,
    default: 'UG'
  },
  year: {
    type: String,
    required: true
  },
  timetable_file: {
    type: String,
    required: true
  }
}, { timestamps: true });

export default mongoose.model('ClassTimetable', classTimetableSchema);