import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

export default function Books() {
  const [books, setBooks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    supplier_company_name: '',
    bill_no: '',
    name: '',
    author: '',
    quantity: 1,
    rate: 0,
    publisher: '',
    get_date: ''
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const { data } = await api.get('/books');
      setBooks(data);
    } catch (error) {
      toast.error('Failed to fetch books');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/books', formData);
      toast.success('Book added successfully');
      setShowModal(false);
      setFormData({
        supplier_company_name: '',
        bill_no: '',
        name: '',
        author: '',
        quantity: 1,
        rate: 0,
        publisher: '',
        get_date: ''
      });
      fetchBooks();
    } catch (error) {
      toast.error('Failed to add book');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this book?')) {
      try {
        await api.delete(`/books/${id}`);
        toast.success('Book deleted');
        fetchBooks();
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Books Management</h1>

        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">All Books</h2>
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" /> Add Book
            </button>
          </div>

          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">S.No</th>
                <th className="px-4 py-3 text-left">Supplier Company</th>
                <th className="px-4 py-3 text-left">Bill No</th>
                <th className="px-4 py-3 text-left">Book Name</th>
                <th className="px-4 py-3 text-left">Author</th>
                <th className="px-4 py-3 text-left">Quantity</th>
                <th className="px-4 py-3 text-left">Rate</th>
                <th className="px-4 py-3 text-left">Publisher</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book, index) => (
                <tr key={book._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3">{book.supplier_company_name}</td>
                  <td className="px-4 py-3">{book.bill_no}</td>
                  <td className="px-4 py-3">{book.name}</td>
                  <td className="px-4 py-3">{book.author}</td>
                  <td className="px-4 py-3">{book.quantity}</td>
                  <td className="px-4 py-3">{book.rate}</td>
                  <td className="px-4 py-3">{book.publisher}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(book._id)} className="text-red-600 hover:text-red-800">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4">Add Book</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Supplier Company Name</label>
                    <input type="text" placeholder="Supplier Company Name" value={formData.supplier_company_name} onChange={(e) => setFormData({...formData, supplier_company_name: e.target.value})} className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Bill No</label>
                    <input type="text" placeholder="Bill No" value={formData.bill_no} onChange={(e) => setFormData({...formData, bill_no: e.target.value})} className="input-field" required />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Book Name</label>
                    <input type="text" placeholder="Book Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Author</label>
                    <input type="text" placeholder="Author" value={formData.author} onChange={(e) => setFormData({...formData, author: e.target.value})} className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Publisher</label>
                    <input type="text" placeholder="Publisher" value={formData.publisher} onChange={(e) => setFormData({...formData, publisher: e.target.value})} className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Quantity</label>
                    <input type="number" placeholder="Quantity" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})} className="input-field" min="1" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Rate</label>
                    <input type="number" placeholder="Rate" value={formData.rate} onChange={(e) => setFormData({...formData, rate: parseFloat(e.target.value)})} className="input-field" min="0" step="0.01" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Date</label>
                    <input type="date" value={formData.get_date} onChange={(e) => setFormData({...formData, get_date: e.target.value})} className="input-field" required />
                  </div>
                </div>
                <div className="flex justify-end gap-4 mt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Add Book</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
