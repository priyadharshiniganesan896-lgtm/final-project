import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Eye, X } from 'lucide-react';

export default function AddBook() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewBook, setViewBook] = useState(null);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    supplier_company_name: '',
    bill_no: '',
    book_name: '',
    author: '',
    quantity: 1,
    rate: 0,
    publisher: '',
    get_date: '',
    give_to_date: ''
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/books');
      setBooks(res.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        supplier_company_name: formData.supplier_company_name,
        bill_no: formData.bill_no,
        name: formData.book_name,
        author: formData.author,
        quantity: parseInt(formData.quantity),
        rate: parseFloat(formData.rate),
        publisher: formData.publisher,
        get_date: formData.get_date,
        give_to_date: formData.give_to_date || null
      };
      
      if (editingBook) {
        await api.put(`/books/${editingBook._id}`, payload);
        toast.success('Book updated successfully');
      } else {
        await api.post('/books', payload);
        toast.success('Book added successfully');
      }
      
      setShowModal(false);
      resetForm();
      fetchBooks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save book');
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      supplier_company_name: book.supplier_company_name || '',
      bill_no: book.bill_no || '',
      book_name: book.name || '',
      author: book.author || '',
      quantity: book.quantity || 1,
      rate: book.rate || 0,
      publisher: book.publisher || '',
      get_date: book.get_date ? book.get_date.split('T')[0] : '',
      give_to_date: book.give_to_date ? book.give_to_date.split('T')[0] : ''
    });
    setShowModal(true);
  };

  const handleView = (book) => {
    setViewBook(book);
    setShowViewModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await api.delete(`/books/${id}`);
        toast.success('Book deleted successfully');
        fetchBooks();
      } catch (error) {
        toast.error('Failed to delete book');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      supplier_company_name: '',
      bill_no: '',
      book_name: '',
      author: '',
      quantity: 1,
      rate: 0,
      publisher: '',
      get_date: '',
      give_to_date: ''
    });
    setEditingBook(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-GB');
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Library Management - Add Book</h1>
          <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Add Book
          </button>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">S.No</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Supplier Company</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Bill No</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Book Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Author</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Qty</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Rate</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Publisher</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Get Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Give To Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-gray-500">Loading...</td>
                  </tr>
                ) : books.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-gray-500">No books found</td>
                  </tr>
                ) : (
                  books.map((book, index) => (
                    <tr key={book._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{index + 1}</td>
                      <td className="px-4 py-3 text-sm">{book.supplier_company_name}</td>
                      <td className="px-4 py-3 text-sm">{book.bill_no}</td>
                      <td className="px-4 py-3 text-sm font-medium">{book.name}</td>
                      <td className="px-4 py-3 text-sm">{book.author}</td>
                      <td className="px-4 py-3 text-sm">{book.quantity}</td>
                      <td className="px-4 py-3 text-sm">₹{book.rate}</td>
                      <td className="px-4 py-3 text-sm">{book.publisher}</td>
                      <td className="px-4 py-3 text-sm">{formatDate(book.get_date)}</td>
                      <td className="px-4 py-3 text-sm">{formatDate(book.give_to_date)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => handleView(book)} className="p-1 text-blue-600 hover:text-blue-800" title="View">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleEdit(book)} className="p-1 text-green-600 hover:text-green-800" title="Edit">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(book._id)} className="p-1 text-red-600 hover:text-red-800" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-xl font-bold">{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
                <button onClick={() => { setShowModal(false); resetForm(); }} className="p-1 hover:bg-gray-100 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Supplier Company Name *</label>
                    <input
                      type="text"
                      value={formData.supplier_company_name}
                      onChange={(e) => setFormData({...formData, supplier_company_name: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Bill Number *</label>
                    <input
                      type="text"
                      value={formData.bill_no}
                      onChange={(e) => setFormData({...formData, bill_no: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Book Name *</label>
                    <input
                      type="text"
                      value={formData.book_name}
                      onChange={(e) => setFormData({...formData, book_name: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Author *</label>
                    <input
                      type="text"
                      value={formData.author}
                      onChange={(e) => setFormData({...formData, author: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Quantity *</label>
                    <input
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                      className="input-field"
                      min="1"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Rate (Price per book) *</label>
                    <input
                      type="number"
                      value={formData.rate}
                      onChange={(e) => setFormData({...formData, rate: e.target.value})}
                      className="input-field"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Publisher *</label>
                    <input
                      type="text"
                      value={formData.publisher}
                      onChange={(e) => setFormData({...formData, publisher: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Get Date (Purchase Date) *</label>
                    <input
                      type="date"
                      value={formData.get_date}
                      onChange={(e) => setFormData({...formData, get_date: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Give To Date (Issue Date)</label>
                    <input
                      type="date"
                      value={formData.give_to_date}
                      onChange={(e) => setFormData({...formData, give_to_date: e.target.value})}
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-4 pt-4">
                  <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">{editingBook ? 'Update' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showViewModal && viewBook && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-2xl">
              <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-xl font-bold">Book Details</h2>
                <button onClick={() => { setShowViewModal(false); setViewBook(null); }} className="p-1 hover:bg-gray-100 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Book ID</p>
                    <p className="font-medium">{viewBook.bookId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Supplier Company Name</p>
                    <p className="font-medium">{viewBook.supplier_company_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Bill Number</p>
                    <p className="font-medium">{viewBook.bill_no}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Book Name</p>
                    <p className="font-medium">{viewBook.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Author</p>
                    <p className="font-medium">{viewBook.author}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Publisher</p>
                    <p className="font-medium">{viewBook.publisher}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Quantity</p>
                    <p className="font-medium">{viewBook.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Available</p>
                    <p className="font-medium">{viewBook.available}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Rate</p>
                    <p className="font-medium">₹{viewBook.rate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Value</p>
                    <p className="font-medium">₹{viewBook.rate * viewBook.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Get Date</p>
                    <p className="font-medium">{formatDate(viewBook.get_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Give To Date</p>
                    <p className="font-medium">{formatDate(viewBook.give_to_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Created At</p>
                    <p className="font-medium">{formatDate(viewBook.createdAt)}</p>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t flex justify-end">
                <button onClick={() => { setShowViewModal(false); setViewBook(null); }} className="btn-secondary">Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
