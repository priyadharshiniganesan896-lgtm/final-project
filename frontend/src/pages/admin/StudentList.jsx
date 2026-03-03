import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, Eye, Check } from 'lucide-react';

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [filters, setFilters] = useState({ academicYear: '', courseType: '', course: '', branch: '' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selected, setSelected] = useState([]);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [filterOptions, setFilterOptions] = useState({
    academicYears: [],
    courseTypes: [],
    courses: [],
    branches: []
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudents();
    fetchFilterOptions();
  }, [filters, page, limit]);

  const fetchFilterOptions = async () => {
    try {
      const { data } = await api.get('/students');
      const allStudents = data.students || [];
      
      setFilterOptions({
        academicYears: [...new Set(allStudents.map(s => s.academicYear).filter(Boolean))],
        courseTypes: [...new Set(allStudents.map(s => s.courseType).filter(Boolean))],
        courses: [...new Set(allStudents.map(s => s.course).filter(Boolean))],
        branches: [...new Set(allStudents.map(s => s.branch).filter(Boolean))]
      });
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/students', { params: { ...filters, page, limit } });
      setStudents(data.students || []);
    } catch (error) {
      toast.error('Failed to fetch students');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this student?')) {
      try {
        await api.delete(`/students/${id}`);
        toast.success('Student deleted');
        fetchStudents();
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  const handleView = (student) => {
    setViewData(student);
    setShowViewModal(true);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Student Management</h1>
          <button onClick={() => navigate('/admin/students/add')} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Add Student
          </button>
        </div>

        <div className="card">
          <div className="grid grid-cols-4 gap-4 mb-6">
            <select value={filters.academicYear} onChange={(e) => setFilters({...filters, academicYear: e.target.value})} className="input-field">
              <option value="">All Academic Years</option>
              {filterOptions.academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
            
            <select value={filters.courseType} onChange={(e) => setFilters({...filters, courseType: e.target.value})} className="input-field">
              <option value="">All Course Types</option>
              {filterOptions.courseTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            
            <select value={filters.course} onChange={(e) => setFilters({...filters, course: e.target.value})} className="input-field">
              <option value="">All Courses</option>
              {filterOptions.courses.map(course => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
            
            <select value={filters.branch} onChange={(e) => setFilters({...filters, branch: e.target.value})} className="input-field">
              <option value="">All Branches</option>
              {filterOptions.branches.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">S.No</th>
                  <th className="px-6 py-3 text-left">Register No</th>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">UMIS No</th>
                  <th className="px-6 py-3 text-left">Phone</th>
                  <th className="px-6 py-3 text-left">Course Type</th>
                  <th className="px-6 py-3 text-left">Course</th>
                  <th className="px-6 py-3 text-left">Branch</th>
                  <th className="px-6 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">{(page - 1) * limit + index + 1}</td>
                    <td className="px-6 py-4">{student.registerNo}</td>
                    <td className="px-6 py-4">{student.name}</td>
                    <td className="px-6 py-4">{student.umisNo}</td>
                    <td className="px-6 py-4">{student.studentMobile}</td>
                    <td className="px-6 py-4">{student.courseType}</td>
                    <td className="px-6 py-4">{student.course}</td>
                    <td className="px-6 py-4">{student.branch}</td>
                    <td className="px-6 py-4 flex gap-2">
                      <button onClick={() => handleView(student)} className="text-green-600 hover:text-green-800" title="View">
                        <Eye className="w-5 h-5" />
                      </button>
                      <button onClick={() => navigate(`/admin/students/edit/${student.registerNo}`)} className="text-blue-600 hover:text-blue-800" title="Edit">
                        <Edit className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleDelete(student._id)} className="text-red-600 hover:text-red-800" title="Delete">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-4">
            <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="input-field w-32">
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="75">75</option>
              <option value="100">100</option>
            </select>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} className="btn-secondary">Previous</button>
              <button onClick={() => setPage(p => p + 1)} className="btn-secondary">Next</button>
            </div>
          </div>
        </div>

        {/* View Modal */}
        {showViewModal && viewData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl p-8 w-full max-w-4xl m-4 max-h-[90vh] overflow-y-auto">
              <h2 className="text-3xl font-bold mb-6">Student Details</h2>
              <div className="space-y-6">
                {/* Photo Section */}
                {viewData.photo && (
                  <div className="flex justify-center mb-6">
                    <div className="relative">
                      <img 
                        src={`http://localhost:5000/${viewData.photo}`} 
                        alt={viewData.name}
                        className="w-40 h-40 object-cover rounded-lg border-4 border-blue-500 shadow-lg"
                      />
                      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3" /> Photo Uploaded
                      </div>
                    </div>
                  </div>
                )}
                
                <div>
                  <h3 className="text-xl font-bold mb-3">Personal Information</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Register No</label>
                      <p className="text-lg">{viewData.registerNo}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Name</label>
                      <p className="text-lg">{viewData.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">DOB</label>
                      <p className="text-lg">{viewData.dob ? new Date(viewData.dob).toLocaleDateString() : '-'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Gender</label>
                      <p className="text-lg">{viewData.gender}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Blood Group</label>
                      <p className="text-lg">{viewData.bloodGroup || '-'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Aadhaar</label>
                      <p className="text-lg">{viewData.aadhaar}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold mb-3">Contact Information</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Student Mobile</label>
                      <p className="text-lg">{viewData.studentMobile}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Parent Mobile</label>
                      <p className="text-lg">{viewData.parentMobile}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Email</label>
                      <p className="text-lg">{viewData.email}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold mb-3">Academic Information</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Course Type</label>
                      <p className="text-lg">{viewData.courseType}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Course</label>
                      <p className="text-lg">{viewData.course}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Branch</label>
                      <p className="text-lg">{viewData.branch}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Year of Study</label>
                      <p className="text-lg">{viewData.yearOfStudy}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Academic Year</label>
                      <p className="text-lg">{viewData.academicYear}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">UMIS No</label>
                      <p className="text-lg">{viewData.umisNo || '-'}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button onClick={() => setShowViewModal(false)} className="btn-primary px-8 py-3">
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
