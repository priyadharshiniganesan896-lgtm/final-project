import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  bookId: { type: String, required: true, unique: true },
  supplier_company_name: { type: String, required: true },
  bill_no: { type: String, required: true },
  name: { type: String, required: true },
  author: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  rate: { type: Number, required: true },
  publisher: { type: String, required: true },
  get_date: { type: Date, required: true },
  give_to_date: { type: Date },
  publication: String,
  available: { type: Number, required: true, default: 0 }
}, { timestamps: true });

export default mongoose.model('Book', bookSchema);
