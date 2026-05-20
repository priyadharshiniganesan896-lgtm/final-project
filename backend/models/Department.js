import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  courseType: { 
    type: String, 
    required: true,
    enum: ['UG', 'PG'] 
  },
  course: { type: String, required: true },
  branch: { type: String, required: true },
  departmentCode: { type: String },
  name: { type: String }
}, { timestamps: true });

departmentSchema.pre('save', function(next) {
  if (!this.name) {
    this.name = `${this.course} - ${this.branch}`;
  }
  next();
});

export default mongoose.model('Department', departmentSchema);
