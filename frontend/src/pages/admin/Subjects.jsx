import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BookOpen, Plus, Pencil, Trash2, Eye, ChevronRight, ChevronDown, Users, X } from 'lucide-react';

const yearSemesters = {
  'UG 1st Year': { year: 1, semesters: [1, 2] },
  'UG 2nd Year': { year: 2, semesters: [3, 4] },
  'UG 3rd Year': { year: 3, semesters: [5, 6] },
  'PG 1st Year': { year: 1, semesters: [1, 2] },
  'PG 2nd Year': { year: 2, semesters: [3, 4] }
};

export default function Subjects() {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewSubject, setViewSubject] = useState(null);
  const [editingSubject, setEditingSubject] = useState(null);
  const [formData, setFormData] = useState({
    course: 'UG',
    year: 1,
    semester: 1,
    subjectCode: '',
    subjectName: '',
    department: '',
    staffId: ''
  });

  useEffect(() => {
    fetchDepartments();
    fetchFaculty();
  }, []);

  useEffect(() => {
    if (showModal && !editingSubject) {
      setFormData({
        course: selectedCourse || 'UG',
        year: (selectedYear && yearSemesters[selectedYear]?.year) || 1,
        semester: selectedSemester || 1,
        subjectCode: '',
        subjectName: '',
        department: departments[0]?._id || '',
        staffId: ''
      });
    }
  }, [showModal, selectedCourse, selectedYear, selectedSemester, departments, editingSubject]);

  useEffect(() => {
    if (departments.length > 0 && !formData.department) {
      setFormData(prev => ({ ...prev, department: departments[0]._id }));
    }
  }, [departments]);

  useEffect(() => {
    if (selectedCourse && selectedYear && selectedSemester) {
      fetchSubjects();
    }
  }, [selectedCourse, selectedYear, selectedSemester]);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFaculty = async () => {
    try {
      const res = await api.get('/subjects/faculty');
      setFaculty(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/subjects', {
        params: {
          course: selectedCourse,
          year: yearSemesters[selectedYear]?.year,
          semester: selectedSemester
        }
      });
      setSubjects(res.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.department) {
        toast.error('Please select a department');
        return;
      }
      if (!formData.course || !formData.year || !formData.semester) {
        toast.error('Please select course, year and semester');
        return;
      }
      const payload = {
        course: formData.course,
        year: Number(formData.year),
        semester: Number(formData.semester),
        subjectCode: formData.subjectCode,
        subjectName: formData.subjectName,
        department: formData.department,
        staffId: formData.staffId || null
      };
      
      if (editingSubject) {
        await api.put(`/subjects/${editingSubject._id}`, payload);
        toast.success('Subject updated');
      } else {
        await api.post('/subjects', payload);
        toast.success('Subject added');
      }
      setShowModal(false);
      setEditingSubject(null);
      resetForm();
      fetchSubjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save subject');
    }
  };

  const handleEdit = (subject) => {
    setEditingSubject(subject);
    setFormData({
      course: subject.course,
      year: subject.year,
      semester: subject.semester,
      subjectCode: subject.subjectCode,
      subjectName: subject.subjectName,
      department: subject.department?._id || subject.department,
      staffId: subject.staffId?._id || subject.staffId || ''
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
      fetchSubjects();
    } catch (error) {
      toast.error('Failed to delete subject');
    }
  };

  const resetForm = () => {
    setFormData({
      course: 'UG',
      year: 1,
      semester: 1,
      subjectCode: '',
      subjectName: '',
      department: '',
      staffId: ''
    });
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setSelectedYear(null);
    setSelectedSemester(null);
    setSubjects([]);
  };

  const handleYearSelect = (year) => {
    setSelectedYear(year);
    setSelectedSemester(null);
    setSubjects([]);
  };

  const handleSemesterSelect = (semester) => {
    setSelectedSemester(semester);
  };

  const goBack = () => {
    if (selectedSemester) {
      setSelectedSemester(null);
    } else if (selectedYear) {
      setSelectedYear(null);
    } else if (selectedCourse) {
      setSelectedCourse(null);
    }
  };

  const getBreadcrumb = () => {
    const parts = [];
    if (selectedCourse) parts.push(selectedCourse);
    if (selectedYear) parts.push(selectedYear);
    if (selectedSemester) parts.push(`Semester ${selectedSemester}`);
    return parts.join(' > ');
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Subjects Management</h1>
            <p className="text-gray-600">Manage all subjects by course, year and semester</p>
          </div>
        </div>

        {/* Breadcrumb Navigation */}
        {(selectedCourse || selectedYear || selectedSemester) && (
          <div className="flex items-center gap-2 text-sm">
            <button onClick={goBack} className="text-blue-600 hover:underline">
              Back
            </button>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600">{getBreadcrumb()}</span>
          </div>
        )}

        {/* Course Selection */}
        {!selectedCourse && (
          <div className="grid md:grid-cols-2 gap-6">
            <div 
              onClick={() => handleCourseSelect('UG')}
              className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-8 cursor-pointer hover:shadow-lg transition-shadow text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">UG</h2>
                  <p className="text-blue-100">Undergraduate</p>
                  <p className="text-sm text-blue-200 mt-2">3 Years - 6 Semesters</p>
                </div>
                <ChevronRight className="w-8 h-8" />
              </div>
            </div>
            <div 
              onClick={() => handleCourseSelect('PG')}
              className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl p-8 cursor-pointer hover:shadow-lg transition-shadow text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">PG</h2>
                  <p className="text-indigo-100">Postgraduate</p>
                  <p className="text-sm text-indigo-200 mt-2">2 Years - 4 Semesters</p>
                </div>
                <ChevronRight className="w-8 h-8" />
              </div>
            </div>
          </div>
        )}

        {/* Year Selection */}
        {selectedCourse && !selectedYear && (
          <div className="grid md:grid-cols-3 gap-6">
            {selectedCourse === 'UG' && [
              { label: 'UG 1st Year', desc: 'Semester 1 & 2' },
              { label: 'UG 2nd Year', desc: 'Semester 3 & 4' },
              { label: 'UG 3rd Year', desc: 'Semester 5 & 6' }
            ].map((item) => (
              <div
                key={item.label}
                onClick={() => handleYearSelect(item.label)}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all"
              >
                <h3 className="text-xl font-bold text-gray-800 mb-1">{item.label}</h3>
                <p className="text-gray-500">{item.desc}</p>
              </div>
            ))}
            {selectedCourse === 'PG' && [
              { label: 'PG 1st Year', desc: 'Semester 1 & 2' },
              { label: 'PG 2nd Year', desc: 'Semester 3 & 4' }
            ].map((item) => (
              <div
                key={item.label}
                onClick={() => handleYearSelect(item.label)}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 cursor-pointer hover:border-indigo-500 hover:shadow-lg transition-all"
              >
                <h3 className="text-xl font-bold text-gray-800 mb-1">{item.label}</h3>
                <p className="text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* Semester Selection */}
        {selectedYear && !selectedSemester && (
          <div className="grid md:grid-cols-2 gap-6">
            {yearSemesters[selectedYear].semesters.map((sem) => (
              <div
                key={sem}
                onClick={() => handleSemesterSelect(sem)}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 cursor-pointer hover:border-green-500 hover:shadow-lg transition-all"
              >
                <h3 className="text-xl font-bold text-gray-800">Semester {sem}</h3>
                <p className="text-gray-500">
                  {yearSemesters[selectedYear].year === 1 && sem <= 2 && 'Foundation Year'}
                  {yearSemesters[selectedYear].year === 2 && sem <= 4 && 'Intermediate Year'}
                  {yearSemesters[selectedYear].year === 3 && 'Final Year'}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Subjects Table */}
        {selectedSemester && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {selectedCourse} - {selectedYear} - Semester {selectedSemester}
                </h2>
                <p className="text-gray-500">{subjects.length} subjects found</p>
              </div>
              <button
                onClick={() => {
                  setEditingSubject(null);
                  setFormData({
                    course: selectedCourse,
                    year: yearSemesters[selectedYear]?.year || 1,
                    semester: selectedSemester,
                    subjectCode: '',
                    subjectName: '',
                    department: departments[0]?._id || '',
                    staffId: ''
                  });
                  setShowModal(true);
                }}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Subject
              </button>
            </div>

            {loading ? (
              <div className="text-center py-10">Loading...</div>
            ) : subjects.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No subjects found for this semester</p>
                <button
                  onClick={() => {
                    setEditingSubject(null);
                    setFormData({
                      course: selectedCourse,
                      year: yearSemesters[selectedYear]?.year || 1,
                      semester: selectedSemester,
                      subjectCode: '',
                      subjectName: '',
                      department: departments[0]?._id || '',
                      staffId: ''
                    });
                    setShowModal(true);
                  }}
                  className="mt-4 text-blue-600 hover:underline"
                >
                  Add the first subject
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">S.No</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Subject Code</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Subject Name</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Staff Assigned</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject, index) => (
                      <tr key={subject._id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{index + 1}</td>
                        <td className="px-4 py-3 font-mono text-sm">{subject.subjectCode}</td>
                        <td className="px-4 py-3 font-medium">{subject.subjectName}</td>
                        <td className="px-4 py-3">
                          {subject.staffId ? (
                            <span className="text-green-600">{subject.staffId.name}</span>
                          ) : (
                            <span className="text-gray-400">Not assigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleView(subject)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                              title="View"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleEdit(subject)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(subject._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded"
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
        )}

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" key={formData.course + '-' + formData.year}>
            <div className="bg-white rounded-xl p-6 w-full max-w-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">
                  {editingSubject ? 'Edit Subject' : 'Add Subject'}
                </h3>
                <button onClick={() => { setShowModal(false); setEditingSubject(null); }} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                    <select
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                      className="input-field"
                      required
                    >
                      <option value={1}>1st Year</option>
                      <option value={2}>2nd Year</option>
                      <option value={3}>3rd Year</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                    <select
                      value={formData.semester}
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map((dept) => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject Code</label>
                  <input
                    type="text"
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
                    value={formData.subjectName}
                    onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Introduction to Programming"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Staff Assigned</label>
                  <select
                    value={formData.staffId}
                    onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Not Assigned</option>
                    {faculty.map((f) => (
                      <option key={f._id} value={f._id}>{f.name} ({f.userId})</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    {editingSubject ? 'Update Subject' : 'Add Subject'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowModal(false); setEditingSubject(null); }}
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
                <button onClick={() => { setShowViewModal(false); setViewSubject(null); }} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Course</p>
                    <p className="font-medium">{viewSubject.course}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Year</p>
                    <p className="font-medium">{viewSubject.year}st Year</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Semester</p>
                    <p className="font-medium">Semester {viewSubject.semester}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Department</p>
                    <p className="font-medium">{viewSubject.department?.name || 'N/A'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Subject Code</p>
                  <p className="font-medium font-mono">{viewSubject.subjectCode}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Subject Name</p>
                  <p className="font-medium">{viewSubject.subjectName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Staff Assigned</p>
                  <p className="font-medium">{viewSubject.staffId?.name || 'Not Assigned'}</p>
                </div>
              </div>

              <button
                onClick={() => { setShowViewModal(false); setViewSubject(null); }}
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
