import mongoose from 'mongoose';

const feeCategorySchema = new mongoose.Schema({
  category: { type: String, required: true },
  amount: { type: Number, default: 0 },
  description: { type: String }
});

const feeStructureSchema = new mongoose.Schema({
  academicYear: { type: String, required: true },
  department: { type: String, required: true },
  course: { type: String, required: true },
  ugPg: { type: String, enum: ['UG', 'PG'], required: true },
  categories: [feeCategorySchema],
  total: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('FeeStructure', feeStructureSchema);
