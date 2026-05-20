import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Printer } from 'lucide-react';

export default function Transactions() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('staff');
  const [transactions, setTransactions] = useState([]);
  const [showIssue, setShowIssue] = useState(false);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [bookSearchTerm, setBookSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showBookSuggestions, setShowBookSuggestions] = useState(false);
  const [issueData, setIssueData] = useState({ userId: '', bookId: '', userType: 'student' });

  useEffect(() => {
    fetchTransactions();
    fetchBooks();
    fetchUsers();
  }, [tab]);

  const fetchUsers = async () => {
    try {
      const { data: staffData } = await api.get('/staff');
      const { data: studentData } = await api.get('/students');
      const allUsers = [
        ...staffData.map(s => ({ ...s, type: 'staff', displayId: s.userId })),
        ...(studentData.students || []).map(s => ({ ...s, type: 'student', displayId: s.registerNo }))
      ];
      console.log('Fetched users:', allUsers);
      setUsers(allUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    }
  };

  const fetchTransactions = async () => {
    try {
      const { data } = await api.get('/books/transactions', { params: { userType: tab } });
      setTransactions(data);
    } catch (error) {
      toast.error('Failed to fetch transactions');
    }
  };

  const fetchBooks = async () => {
    try {
      const { data } = await api.get('/books');
      setBooks(data.filter(b => b.available > 0));
    } catch (error) {
      console.error(error);
    }
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    if (value.length > 0) {
      const filtered = users.filter(u => 
        u.type === issueData.userType &&
        (u.displayId?.toLowerCase().includes(value.toLowerCase()) ||
        u.name?.toLowerCase().includes(value.toLowerCase()))
      );
      setFilteredUsers(filtered);
      setShowSuggestions(true);
    } else {
      setFilteredUsers([]);
      setShowSuggestions(false);
    }
  };

  const handleBookSearch = (value) => {
    setBookSearchTerm(value);
    if (value.length > 0) {
      const filtered = books.filter(b => 
        b.bookId?.toLowerCase().includes(value.toLowerCase()) ||
        b.name?.toLowerCase().includes(value.toLowerCase()) ||
        b.author?.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredBooks(filtered);
      setShowBookSuggestions(true);
    } else {
      setFilteredBooks([]);
      setShowBookSuggestions(false);
    }
  };

  const selectBook = (book) => {
    setBookSearchTerm(`${book.bookId} - ${book.name}`);
    setIssueData({...issueData, bookId: book._id});
    setShowBookSuggestions(false);
  };

  const selectUser = (user) => {
    setSearchTerm(`${user.displayId} - ${user.name}`);
    setIssueData({...issueData, userId: user.displayId});
    setShowSuggestions(false);
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    try {
      await api.post('/books/issue', { ...issueData, userType: issueData.userType });
      toast.success('Book issued successfully');
      setShowIssue(false);
      setIssueData({ userId: '', bookId: '', userType: 'student' });
      setSearchTerm('');
      setBookSearchTerm('');
      fetchTransactions();
      fetchBooks();
    } catch (error) {
      toast.error('Failed to issue book');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/books/transactions/${id}`, { status: newStatus });
      toast.success('Status updated');
      fetchTransactions();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleReturn = async (id) => {
    try {
      await api.put(`/books/return/${id}`, { returnDate: new Date() });
      toast.success('Book returned successfully');
      fetchTransactions();
    } catch (error) {
      toast.error('Failed to return book');
    }
  };

  const handleClose = async (id) => {
    try {
      await api.put(`/books/transactions/${id}`, { status: 'closed' });
      toast.success('Transaction closed');
      fetchTransactions();
    } catch (error) {
      toast.error('Failed to close transaction');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await api.delete(`/books/transactions/${id}`);
      toast.success('Transaction deleted');
      fetchTransactions();
    } catch (error) {
      toast.error('Failed to delete transaction');
    }
  };

  const handlePrint = () => navigate(`/librarian/transactions/print?userType=${tab}`);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <h1 className="text-3xl font-bold">Book Transactions</h1>
          <div className="flex gap-4">
            <button onClick={() => setShowIssue(true)} className="btn-primary">Issue Book</button>
            <button onClick={handlePrint} className="btn-secondary flex items-center gap-2">
              <Printer className="w-5 h-5" /> Print
            </button>
          </div>
        </div>

        <div className="flex gap-4 no-print">
          <button onClick={() => setTab('staff')} className={`btn-${tab === 'staff' ? 'primary' : 'secondary'}`}>
            Books Taken by Staff
          </button>
          <button onClick={() => setTab('student')} className={`btn-${tab === 'student' ? 'primary' : 'secondary'}`}>
            Books Taken by Students
          </button>
        </div>

        <div className="card">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">{tab === 'staff' ? 'Staff ID' : 'Register No'}</th>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Book ID</th>
                <th className="px-6 py-3 text-left">Book Name</th>
                <th className="px-6 py-3 text-left">Author</th>
                <th className="px-6 py-3 text-left">Taken Date</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{t.borrowerId || t.borrower?.userId || t.borrower?.registerNo}</td>
                  <td className="px-6 py-4">{t.borrowerName || t.borrower?.name}</td>
                  <td className="px-6 py-4">{t.book?.bookId}</td>
                  <td className="px-6 py-4">{t.book?.name}</td>
                  <td className="px-6 py-4">{t.book?.author}</td>
                  <td className="px-6 py-4">{new Date(t.takenDate || t.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <select 
                      value={t.status}
                      onChange={(e) => handleStatusChange(t._id, e.target.value)}
                      disabled={t.status === 'closed'}
                      className={`px-3 py-1 rounded text-sm border ${
                        t.status === 'issued' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' : 
                        t.status === 'returned' ? 'bg-green-100 text-green-800 border-green-300' : 
                        t.status === 'taken' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                        t.status === 'closed' ? 'bg-red-100 text-red-800 border-red-300 cursor-not-allowed' :
                        'bg-gray-100 text-gray-800 border-gray-300'
                      }`}
                    >
                      <option value="issued">Issued</option>
                      <option value="taken">Taken</option>
                      <option value="returned">Returned</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 no-print">
                    <div className="flex gap-2">
                      {t.status === 'issued' && (
                        <button onClick={() => handleReturn(t._id)} className="btn-primary text-sm">
                          Return
                        </button>
                      )}
                      {t.status === 'returned' && (
                        <button onClick={() => handleClose(t._id)} className="btn-secondary text-sm">
                          Close
                        </button>
                      )}
                      <button onClick={() => handleDelete(t._id)} className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showIssue && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h2 className="text-xl font-bold mb-4">Issue Book</h2>
              <form onSubmit={handleIssue} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">User Type</label>
                  <select 
                    value={issueData.userType} 
                    onChange={(e) => {
                      setIssueData({...issueData, userType: e.target.value, userId: ''});
                      setSearchTerm('');
                      setFilteredUsers([]);
                    }} 
                    className="input-field"
                  >
                    <option value="student">Student</option>
                    <option value="staff">Staff</option>
                  </select>
                </div>
                <div className="relative">
                  <label className="block text-sm font-medium mb-2">Search User (Staff ID / Register No / Name)</label>
                  <input 
                    type="text" 
                    placeholder="Type to search... (e.g., GASCCSC01 or 24CSC001)" 
                    value={searchTerm} 
                    onChange={(e) => handleSearch(e.target.value)}
                    onFocus={() => searchTerm && setShowSuggestions(true)}
                    className="input-field" 
                    required 
                  />
                  {showSuggestions && filteredUsers.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredUsers.map(u => (
                        <div 
                          key={u._id} 
                          onClick={() => selectUser(u)}
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer border-b"
                        >
                          <div className="font-medium">{u.displayId}</div>
                          <div className="text-sm text-gray-600">{u.name} ({u.type === 'staff' ? 'Staff' : 'Student'})</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="relative">
                  <label className="block text-sm font-medium mb-2">Search Book (Book ID / Name / Author)</label>
                  <input 
                    type="text" 
                    placeholder="Type to search books..." 
                    value={bookSearchTerm} 
                    onChange={(e) => handleBookSearch(e.target.value)}
                    onFocus={() => bookSearchTerm && setShowBookSuggestions(true)}
                    className="input-field" 
                    required 
                  />
                  {showBookSuggestions && filteredBooks.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredBooks.map(b => (
                        <div 
                          key={b._id} 
                          onClick={() => selectBook(b)}
                          className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b"
                        >
                          <div className="font-medium text-blue-600">{b.bookId} - {b.name}</div>
                          <div className="text-sm text-gray-600">Author: {b.author}</div>
                          <div className="text-xs text-green-600 mt-1">Available: {b.available} copies</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-4">
                  <button type="button" onClick={() => setShowIssue(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Issue</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
