import Book from '../models/Book.js';
import BookTransaction from '../models/BookTransaction.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import { generateBookId } from '../utils/generators.js';

export const createBook = async (req, res) => {
  try {
    const { 
      name, author, publication, quantity, rate, publisher,
      supplier_company_name, bill_no, get_date, give_to_date
    } = req.body;

    const count = await Book.countDocuments();
    const bookId = generateBookId(count + 1);

    const book = await Book.create({
      bookId,
      supplier_company_name,
      bill_no,
      name,
      author,
      publication,
      quantity,
      rate,
      publisher,
      get_date,
      give_to_date,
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
    console.log('Fetching transactions for userType:', userType);
    
    const query = {};
    if (userType === 'staff') query.borrowerType = 'staff';
    else if (userType === 'student') query.borrowerType = 'student';
    // If userType is not provided, return all transactions

    console.log('Query:', query);

    let transactions = await BookTransaction.find(query).sort({ createdAt: -1 });
    console.log('Found transactions (raw):', transactions.length);

    if (transactions.length === 0) {
      return res.json([]);
    }

    transactions = await BookTransaction.populate(transactions, { 
      path: 'book',
      model: 'Book'
    });
    console.log('After book populate:', transactions.length);

    transactions = await BookTransaction.populate(transactions, { 
      path: 'borrower',
      refPath: 'borrowerModel',
      strictPopulate: false
    });
    console.log('After borrower populate:', transactions.length);

    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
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

export const updateBook = async (req, res) => {
  try {
    const { 
      supplier_company_name, bill_no, name, author, publication,
      quantity, rate, publisher, get_date, give_to_date
    } = req.body;

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const quantityDiff = quantity - book.quantity;
    
    book.supplier_company_name = supplier_company_name;
    book.bill_no = bill_no;
    book.name = name;
    book.author = author;
    book.publication = publication;
    book.quantity = quantity;
    book.rate = rate;
    book.publisher = publisher;
    book.get_date = get_date;
    book.give_to_date = give_to_date;
    book.available = book.available + quantityDiff;

    await book.save();

    res.status(200).json({ message: 'Book updated', book });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
