import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, BookOpen, Edit2, Trash2, Eye } from 'lucide-react';

export default function Subjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [staffOptions, setStaffOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewSubject, setViewSubject] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    subjectCode: '',
    subjectName: '',
    staffId: '',
    year: 1,
    semester: 1,
    course: 'UG'
  });

  const isFaculty = user?.role === 'faculty';
  const isHOD = user?.role === 'hod';
  const canManage = isHOD; // Only HOD can add/edit/delete
  const facultyId = isFaculty ? (user?._id || user?.id) : null;

  useEffect(() => {
    fetchStaff();
    fetchAllSubjects();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await api.get('/staff');
      setStaffOptions(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        subjectCode: formData.subjectCode,
        subjectName: formData.subjectName,
        staffId: formData.staffId || null,
        year: Number(formData.year),
        semester: Number(formData.semester),
        course: formData.course
      };

      if (editMode) {
        await api.put(`/subjects/${editId}`, payload);
        toast.success('Subject updated');
      } else {
        await api.post('/subjects', payload);
        toast.success('Subject added');
      }
      setShowModal(false);
      setEditMode(false);
      setEditId(null);
      setFormData({ subjectCode: '', subjectName: '', staffId: '', year: 1, semester: 1, course: 'UG' });
      fetchAllSubjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save subject');
    }
  };

  const handleEdit = (subject) => {
    setEditMode(true);
    setEditId(subject._id);
    setFormData({
      subjectCode: subject.subjectCode,
      subjectName: subject.subjectName,
      staffId: subject.staffId?._id || subject.staffId || '',
      year: subject.year,
      semester: subject.semester,
      course: subject.course || 'UG'
    });
    setShowModal(true);
  };

  const handleView = (subject) => {
    setViewSubject(subject);
    setShowViewModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this subject?')) return;
    try {
      await api.delete(`/subjects/${id}`);
      toast.success('Subject deleted');
      fetchAllSubjects();
    } catch (error) {
      toast.error('Failed to delete subject');
    }
  };

  const resetForm = () => {
    setFormData({ subjectCode: '', subjectName: '', staffId: '', year: 1, semester: 1, course: 'UG' });
  };

  const fetchAllSubjects = async () => {
    setLoading(true);
    try {
      const params = {};

      // Faculty can only see subjects assigned to them
      if (isFaculty && facultyId) {
        params.staffId = facultyId;
      }
      // HOD can see all subjects (no department filter needed)
      // Admin can see all subjects

      console.log('Fetching subjects with params:', params);
      const res = await api.get('/subjects', { params });
      console.log('Received subjects:', res.data);
      setSubjects(res.data);

      if (isFaculty && res.data.length === 0) {
        toast.error('No subjects assigned to you. Please contact HOD.');
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllSubjects();
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isFaculty ? 'My Subjects' : isHOD ? 'Subjects Management' : 'Subjects Management'}
            </h1>
            <p className="text-gray-600">
              {isFaculty ? 'View your assigned subjects' : isHOD ? 'Manage subjects for your department' : 'Manage all subjects'}
            </p>
          </div>
        </div>

        {/* Subjects Table */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-800">All Subjects</h2>
              <p className="text-gray-500">{subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'} found</p>
            </div>
            {canManage && (
              <button
                onClick={() => {
                  resetForm();
                  setEditMode(false);
                  setShowModal(true);
                }}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Subject
              </button>
            )}
          </div>

          {loading ? (
            <div className="text-center py-10">Loading...</div>
          ) : subjects.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No subjects found</p>
              {canManage && (
                <button
                  onClick={() => {
                    resetForm();
                    setEditMode(false);
                    setShowModal(true);
                  }}
                  className="mt-4 text-blue-600 hover:underline"
                >
                  Add the first subject
                </button>
              )}
            </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">S.No</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Subject Code</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Subject Name</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Class</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Faculty</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject, index) => (
                      <tr key={subject._id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{index + 1}</td>
                        <td className="px-4 py-3 font-mono text-sm">{subject.subjectCode}</td>
                        <td className="px-4 py-3 font-medium">{subject.subjectName}</td>
                        <td className="px-4 py-3">{subject.course} - Year {subject.year}, Sem {subject.semester}</td>
                        <td className="px-4 py-3">
                          {subject.staffId ? (
                            <span className="text-green-600">{subject.staffId.name}</span>
                          ) : (
                            <span className="text-gray-400">Not Assigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {canManage && (
                              <>
                                <button
                                  onClick={() => handleEdit(subject)}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded"
                                  title="Edit"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDelete(subject._id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleView(subject)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                              title="View"
                            >
                              <Eye className="w-4 h-4" />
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

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">
                  {editMode ? 'Edit Subject' : 'Add New Subject'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <label className="block text-sm font-bold text-blue-800 mb-2">Course (UG/PG)</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="course"
                        value="UG"
                        checked={formData.course === 'UG'}
                        onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="font-medium">UG</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="course"
                        value="PG"
                        checked={formData.course === 'PG'}
                        onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="font-medium">PG</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject Code</label>
                    <input
                      type="text"
                      name="subjectCode"
                      value={formData.subjectCode}
                      onChange={(e) => setFormData({ ...formData, subjectCode: e.target.value })}
                      className="input-field"
                      placeholder="e.g., BCA101"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
                    <input
                      type="text"
                      name="subjectName"
                      value={formData.subjectName}
                      onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Introduction to Programming"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                    <select
                      name="year"
                      value={formData.year || yearSemesters[selectedYear]?.year || 1}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                      className="input-field"
                      required
                    >
                      <option value={1}>1st Year</option>
                      <option value={2}>2nd Year</option>
                      <option value={3}>3rd Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                    <select
                      name="semester"
                      value={formData.semester || selectedSemester || 1}
                      onChange={(e) => setFormData({ ...formData, semester: parseInt(e.target.value) })}
                      className="input-field"
                      required
                    >
                      <option value={1}>Semester 1</option>
                      <option value={2}>Semester 2</option>
                      <option value={3}>Semester 3</option>
                      <option value={4}>Semester 4</option>
                      <option value={5}>Semester 5</option>
                      <option value={6}>Semester 6</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assign Staff</label>
                  <select
                    name="staffId"
                    value={formData.staffId}
                    onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Not Assigned</option>
                    {staffOptions.map((staff) => (
                      <option key={staff._id} value={staff._id}>{staff.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    {editMode ? 'Update' : 'Add'} Subject
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Modal */}
        {showViewModal && viewSubject && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Subject Details</h3>
                <button onClick={() => setShowViewModal(false)} className="text-gray-500 hover:text-gray-700">
                  ✕
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-500">Subject Code</label>
                  <p className="font-medium">{viewSubject.subjectCode}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Subject Name</label>
                  <p className="font-medium">{viewSubject.subjectName}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Course</label>
                  <p className="font-medium">{viewSubject.course}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Year</label>
                  <p className="font-medium">{viewSubject.year}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Semester</label>
                  <p className="font-medium">{viewSubject.semester}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Assigned Staff</label>
                  <p className="font-medium">
                    {viewSubject.staffId?.name || 'Not assigned'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowViewModal(false)}
                className="btn-secondary w-full mt-6"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
