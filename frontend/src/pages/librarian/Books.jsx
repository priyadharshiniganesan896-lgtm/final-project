import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit } from 'lucide-react';

export default function Books() {
  const [books, setBooks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', author: '', publication: '', quantity: 1 });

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
      setFormData({ name: '', author: '', publication: '', quantity: 1 });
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

        <div className="grid grid-cols-2 gap-6">
          <div className="card cursor-pointer hover:shadow-lg transition">
            <h2 className="text-2xl font-bold text-center">Manage Books</h2>
          </div>
          <div className="card cursor-pointer hover:shadow-lg transition bg-blue-50" onClick={() => setShowModal(true)}>
            <h2 className="text-2xl font-bold text-center text-blue-600">Add Book</h2>
          </div>
        </div>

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
                <th className="px-6 py-3 text-left">Book ID</th>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Author</th>
                <th className="px-6 py-3 text-left">Publication</th>
                <th className="px-6 py-3 text-left">Quantity</th>
                <th className="px-6 py-3 text-left">Available</th>
                <th className="px-6 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map(book => (
                <tr key={book._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{book.bookId}</td>
                  <td className="px-6 py-4">{book.name}</td>
                  <td className="px-6 py-4">{book.author}</td>
                  <td className="px-6 py-4">{book.publication}</td>
                  <td className="px-6 py-4">{book.quantity}</td>
                  <td className="px-6 py-4">{book.available}</td>
                  <td className="px-6 py-4 flex gap-2">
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
            <div className="bg-white rounded-lg p-6 w-96">
              <h2 className="text-xl font-bold mb-4">Add Book</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" placeholder="Book Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input-field" required />
                <input type="text" placeholder="Author" value={formData.author} onChange={(e) => setFormData({...formData, author: e.target.value})} className="input-field" required />
                <input type="text" placeholder="Publication" value={formData.publication} onChange={(e) => setFormData({...formData, publication: e.target.value})} className="input-field" required />
                <input type="number" placeholder="Quantity" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} className="input-field" min="1" required />
                <div className="flex justify-end gap-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Add</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
