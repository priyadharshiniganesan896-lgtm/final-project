import Book from '../models/Book.js';
import BookTransaction from '../models/BookTransaction.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import { generateBookId } from '../utils/generators.js';

export const createBook = async (req, res) => {
  try {
    const { name, author, publication, quantity } = req.body;

    const count = await Book.countDocuments();
    const bookId = generateBookId(count + 1);

    const book = await Book.create({
      bookId,
      name,
      author,
      publication,
      quantity,
      available: quantity
    });

    res.status(201).json({ message: 'Book added', book });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const issueBook = async (req, res) => {
  try {
    console.log('Issue book request:', req.body);
    const { bookId, userId, userType } = req.body;

    const book = await Book.findById(bookId);
    console.log('Book found:', book);
    if (!book || book.available <= 0) {
      return res.status(400).json({ message: 'Book not available' });
    }

    let user, borrowerType, borrowerModel;
    
    if (userType === 'student') {
      user = await Student.findOne({ registerNo: userId });
      console.log('Student found:', user);
      if (user) {
        borrowerType = 'student';
        borrowerModel = 'Student';
      }
    } else {
      user = await User.findOne({ userId });
      console.log('Staff found:', user);
      if (user) {
        borrowerType = 'staff';
        borrowerModel = 'User';
      }
    }

    if (!user) {
      console.log('User not found for:', userId, userType);
      return res.status(404).json({ message: 'User not found' });
    }

    const transaction = await BookTransaction.create({
      book: bookId,
      borrowerType,
      borrower: user._id,
      borrowerModel,
      borrowerId: userId,
      borrowerName: user.name,
      status: 'issued'
    });

    book.available -= 1;
    await book.save();

    res.status(201).json({ message: 'Book issued successfully', transaction });
  } catch (error) {
    console.error('Issue book error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const { userType } = req.query;
    
    const query = {};
    if (userType === 'staff') query.borrowerType = 'staff';
    if (userType === 'student') query.borrowerType = 'student';

    const transactions = await BookTransaction.find(query)
      .populate('book')
      .populate('borrower')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const returnBook = async (req, res) => {
  try {
    const { returnDate } = req.body;

    const transaction = await BookTransaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    transaction.status = 'returned';
    transaction.returnDate = returnDate;
    await transaction.save();

    const book = await Book.findById(transaction.book);
    book.available += 1;
    await book.save();

    res.json({ message: 'Book returned', transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const staffBooks = await BookTransaction.countDocuments({ borrowerType: 'staff', status: 'taken' });
    const studentBooks = await BookTransaction.countDocuments({ borrowerType: 'student', status: 'taken' });

    res.json({ totalBooks, staffBooks, studentBooks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteBook = async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: 'Book deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const { status } = req.body;
    const transaction = await BookTransaction.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('book');
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction updated', transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await BookTransaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.status === 'issued') {
      const book = await Book.findById(transaction.book);
      book.available += 1;
      await book.save();
    }

    await BookTransaction.findByIdAndDelete(req.params.id);
    res.json({ message: 'Transaction deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
