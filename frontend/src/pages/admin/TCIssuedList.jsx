import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Printer, Pencil, Trash2, Eye } from 'lucide-react';

export default function TCIssuedList() {
  const navigate = useNavigate();
  const [tcs, setTcs] = useState([]);
  const [filteredTcs, setFilteredTcs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTCs();
  }, []);

  const fetchTCs = async () => {
    try {
      const { data } = await api.get('/tc');
      setTcs(data);
      setFilteredTcs(data);
    } catch (error) {
      toast.error('Failed to fetch TCs');
    }
  };

  const handleSearch = () => {
    const filtered = tcs.filter(tc => 
      tc.registerNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tc.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tc.tcId?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTcs(filtered);
  };

  const handlePrint = (tcId) => {
    navigate(`/admin/tc/print/${tcId}`);
  };

  const handleView = (tcId) => {
    navigate(`/admin/tc/print/${tcId}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this TC? This action cannot be undone.')) {
      try {
        await api.delete(`/tc/${id}`);
        toast.success('TC deleted successfully');
        fetchTCs();
      } catch (error) {
        toast.error('Failed to delete TC');
      }
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">TC Issued List</h1>
        </div>

        <div className="card">
          <div className="flex gap-4 mb-4">
            <input 
              type="text" 
              placeholder="Search by Register No, Name, or TC ID" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field flex-1"
            />
            <button onClick={handleSearch} className="btn-primary">Search</button>
          </div>
        </div>

        <div className="card">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">S.No</th>
                <th className="px-6 py-3 text-left">Register No</th>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">TC ID</th>
                <th className="px-6 py-3 text-left">Course Type</th>
                <th className="px-6 py-3 text-left">Course</th>
                <th className="px-6 py-3 text-left">Department</th>
                <th className="px-6 py-3 text-left">Date Issued</th>
                <th className="px-6 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTcs.map((tc, index) => (
                <tr key={tc._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{index + 1}</td>
                  <td className="px-6 py-4">{tc.registerNo}</td>
                  <td className="px-6 py-4">{tc.studentName}</td>
                  <td className="px-6 py-4 font-semibold">{tc.tcId}</td>
                  <td className="px-6 py-4">{tc.student?.courseType || '-'}</td>
                  <td className="px-6 py-4">{tc.student?.course || '-'}</td>
                  <td className="px-6 py-4">{tc.student?.branch || '-'}</td>
                  <td className="px-6 py-4">{new Date(tc.dateOfIssue).toLocaleDateString()}</td>
                  <td className="px-6 py-4 flex gap-2">
                    <button onClick={() => handleView(tc._id)} className="text-green-600 hover:text-green-800" title="View">
                      <Eye className="w-5 h-5" />
                    </button>
                    <button onClick={() => handlePrint(tc._id)} className="text-blue-600 hover:text-blue-800" title="Print">
                      <Printer className="w-5 h-5" />
                    </button>
                    <button onClick={() => handleDelete(tc._id)} className="text-red-600 hover:text-red-800" title="Delete">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
