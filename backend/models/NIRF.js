import mongoose from 'mongoose';

const nirfDocumentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  fileUrl: { type: String, required: true },
  year: { type: String },
  ranking: { type: String },
  category: { type: String }
});

const nirfSchema = new mongoose.Schema({
  description: { type: String },
  documents: [nirfDocumentSchema],
  latestRanking: { 
    year: { type: String },
    rank: { type: String },
    category: { type: String }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('NIRF', nirfSchema);
