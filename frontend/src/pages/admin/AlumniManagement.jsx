import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Search, Eye, Check, X, Trash2, Users, Filter } from 'lucide-react';

export default function AlumniManagement() {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('');
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewData, setViewData] = useState(null);

  useEffect(() => {
    fetchAlumni();
  }, []);

  const fetchAlumni = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/alumni/all');
      setAlumni(data);
    } catch (error) {
      toast.error('Failed to fetch alumni');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id) => {
    try {
      await api.put(`/alumni/${id}/verify`);
      toast.success('Alumni verified successfully');
      fetchAlumni();
    } catch (error) {
      toast.error('Failed to verify alumni');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this alumni record?')) return;
    try {
      await api.delete(`/alumni/${id}`);
      toast.success('Alumni deleted successfully');
      fetchAlumni();
    } catch (error) {
      toast.error('Failed to delete alumni');
    }
  };

  const handleView = (alumni) => {
    setViewData(alumni);
    setShowViewModal(true);
  };

  const filteredAlumni = alumni.filter(alum => {
    const matchesSearch = 
      alum.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alum.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alum.phone?.includes(searchTerm) ||
      alum.department?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter ? alum.presentStatus === statusFilter : true;
    const matchesVerification = verificationFilter === '' ? true : 
      verificationFilter === 'verified' ? alum.isVerified : !alum.isVerified;
    
    return matchesSearch && matchesStatus && matchesVerification;
  });

  const renderStatusDetails = (alum) => {
    switch (alum.presentStatus) {
      case 'Higher Studies':
        return (
          <div className="mt-2 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm"><strong>Degree:</strong> {alum.degreeName}</p>
            <p className="text-sm"><strong>College/University:</strong> {alum.collegeUniversity}</p>
          </div>
        );
      case 'Working':
        return (
          <div className="mt-2 p-3 bg-green-50 rounded-lg">
            <p className="text-sm"><strong>Company:</strong> {alum.currentCompany}</p>
            <p className="text-sm"><strong>Designation:</strong> {alum.designation}</p>
            <p className="text-sm"><strong>Location:</strong> {alum.workLocation}</p>
          </div>
        );
      case 'Entrepreneur':
        return (
          <div className="mt-2 p-3 bg-purple-50 rounded-lg">
            <p className="text-sm"><strong>Business:</strong> {alum.businessName}</p>
            <p className="text-sm"><strong>Type:</strong> {alum.businessType}</p>
            <p className="text-sm"><strong>Location:</strong> {alum.businessLocation}</p>
          </div>
        );
      case 'Homemaker':
        return <p className="mt-2 text-gray-500">Currently not in workforce</p>;
      case 'Yet to be Placed':
        return <p className="mt-2 text-gray-500">Seeking employment opportunities</p>;
      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-800">Alumni Management</h1>
          </div>
          <div className="text-sm text-gray-600">
            Total Alumni: {alumni.length}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, phone, department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">All Status</option>
                <option value="Higher Studies">Higher Studies</option>
                <option value="Working">Working</option>
                <option value="Homemaker">Homemaker</option>
                <option value="Yet to be Placed">Yet to be Placed</option>
                <option value="Entrepreneur">Entrepreneur</option>
              </select>
              <select
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">All Records</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : filteredAlumni.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No alumni records found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Phone</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Department</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Batch</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Verified</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAlumni.map((alum) => (
                    <tr key={alum._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{alum.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{alum.email}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{alum.phone}</td>
                      <td className="px-4 py-3 text-sm">{alum.department}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{alum.batch || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          alum.presentStatus === 'Working' ? 'bg-green-100 text-green-800' :
                          alum.presentStatus === 'Higher Studies' ? 'bg-blue-100 text-blue-800' :
                          alum.presentStatus === 'Entrepreneur' ? 'bg-purple-100 text-purple-800' :
                          alum.presentStatus === 'Homemaker' ? 'bg-pink-100 text-pink-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {alum.presentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {alum.isVerified ? (
                          <span className="flex items-center gap-1 text-green-600 text-sm">
                            <Check className="w-4 h-4" /> Verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-gray-500 text-sm">
                            <X className="w-4 h-4" /> Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleView(alum)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {!alum.isVerified && (
                            <button
                              onClick={() => handleVerify(alum._id)}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                              title="Verify"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(alum._id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showViewModal && viewData && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Alumni Details</h2>
                  <button
                    onClick={() => setShowViewModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm text-gray-500">Full Name</label>
                    <p className="font-medium">{viewData.name}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Email</label>
                    <p className="font-medium">{viewData.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Phone</label>
                    <p className="font-medium">{viewData.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Course</label>
                    <p className="font-medium">{viewData.course}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Department</label>
                    <p className="font-medium">{viewData.department}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Batch</label>
                    <p className="font-medium">{viewData.batch || '-'}</p>
                  </div>
                </div>
                
                {viewData.address && (
                  <div>
                    <label className="text-sm text-gray-500">Address</label>
                    <p className="font-medium">{viewData.address}</p>
                  </div>
                )}

                <div>
                  <label className="text-sm text-gray-500">Present Status</label>
                  <p className="font-medium">{viewData.presentStatus}</p>
                  {renderStatusDetails(viewData)}
                </div>

                <div>
                  <label className="text-sm text-gray-500">Verification Status</label>
                  <p className={`font-medium ${viewData.isVerified ? 'text-green-600' : 'text-yellow-600'}`}>
                    {viewData.isVerified ? 'Verified' : 'Pending Verification'}
                  </p>
                </div>
              </div>
              <div className="p-6 border-t flex justify-end gap-3">
                {!viewData.isVerified && (
                  <button
                    onClick={() => { handleVerify(viewData._id); setShowViewModal(false); }}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" /> Verify
                  </button>
                )}
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
