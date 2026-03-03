import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  bookId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  author: { type: String, required: true },
  publication: String,
  quantity: { type: Number, required: true, default: 1 },
  available: { type: Number, required: true }
}, { timestamps: true });

export default mongoose.model('Book', bookSchema);
