import mongoose from 'mongoose';

const bookTransactionSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  borrowerType: { type: String, enum: ['staff', 'student'], required: true },
  borrower: { type: mongoose.Schema.Types.ObjectId, refPath: 'borrowerModel', required: true },
  borrowerModel: { type: String, enum: ['User', 'Student'], required: true },
  borrowerId: String,
  borrowerName: String,
  department: String,
  takenDate: { type: Date, default: Date.now },
  returnDate: Date,
  status: { type: String, enum: ['taken', 'returned', 'issued', 'closed'], default: 'taken' }
}, { timestamps: true });

export default mongoose.model('BookTransaction', bookTransactionSchema);
