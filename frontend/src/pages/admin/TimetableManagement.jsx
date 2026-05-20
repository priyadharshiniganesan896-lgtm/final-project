import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Upload, Trash2, Eye, FileText, Calendar, User, BookOpen, GraduationCap } from 'lucide-react';

export default function TimetableManagement() {
  const [activeTab, setActiveTab] = useState('staff');
  const [staffList, setStaffList] = useState([]);
  const [staffTimetables, setStaffTimetables] = useState([]);
  const [classTimetables, setClassTimetables] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [staffForm, setStaffForm] = useState({
    staff_id: '',
    timetable_file: null
  });
  
  const [classForm, setClassForm] = useState({
    courseType: 'UG',
    year: '',
    timetable_file: null
  });

  const yearOptions = {
    UG: ['1st Year', '2nd Year', '3rd Year'],
    PG: ['1st Year', '2nd Year']
  };

  useEffect(() => {
    fetchStaffList();
    fetchStaffTimetables();
    fetchClassTimetables();
  }, []);

  const fetchStaffList = async () => {
    try {
      const { data } = await api.get('/staff');
      setStaffList(data);
    } catch (error) {
      console.error('Error fetching staff:', error);
    }
  };

  const fetchStaffTimetables = async () => {
    try {
      const { data } = await api.get('/timetable/staff');
      setStaffTimetables(data);
    } catch (error) {
      console.error('Error fetching staff timetables:', error);
    }
  };

  const fetchClassTimetables = async () => {
    try {
      const { data } = await api.get('/timetable/class');
      setClassTimetables(data);
    } catch (error) {
      console.error('Error fetching class timetables:', error);
    }
  };

  const handleStaffFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please upload a PDF or image file');
        return;
      }
      setStaffForm({ ...staffForm, timetable_file: file });
    }
  };

  const handleClassFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please upload a PDF or image file');
        return;
      }
      setClassForm({ ...classForm, timetable_file: file });
    }
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    if (!staffForm.staff_id) {
      toast.error('Please select a staff member');
      return;
    }
    if (!staffForm.timetable_file) {
      toast.error('Please upload a timetable file');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('staff_id', staffForm.staff_id);
      formData.append('timetable_file', staffForm.timetable_file);

      await api.post('/timetable/staff', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Staff timetable uploaded successfully');
      setStaffForm({ staff_id: '', timetable_file: null });
      fetchStaffTimetables();
    } catch (error) {
      console.error('Error uploading staff timetable:', error);
      toast.error(error.response?.data?.message || 'Failed to upload timetable');
    } finally {
      setLoading(false);
    }
  };

  const handleClassSubmit = async (e) => {
    e.preventDefault();
    if (!classForm.year) {
      toast.error('Please select a year');
      return;
    }
    if (!classForm.timetable_file) {
      toast.error('Please upload a timetable file');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('courseType', classForm.courseType);
      formData.append('year', classForm.year);
      formData.append('timetable_file', classForm.timetable_file);

      await api.post('/timetable/class', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Class timetable uploaded successfully');
      setClassForm({ courseType: 'UG', year: '', timetable_file: null });
      fetchClassTimetables();
    } catch (error) {
      console.error('Error uploading class timetable:', error);
      toast.error(error.response?.data?.message || 'Failed to upload timetable');
    } finally {
      setLoading(false);
    }
  };

  const [deleting, setDeleting] = useState(false);

  const deleteStaffTimetable = async (id) => {
    if (deleting) return;
    const confirmed = window.confirm('Are you sure you want to delete this timetable?');
    if (!confirmed) return;
    setDeleting(true);
    try {
      console.log('Deleting id:', id);
      await api.delete(`/timetable/staff/${id}`);
      toast.success('Timetable deleted successfully');
      fetchStaffTimetables();
    } catch (error) {
      console.error('Error deleting timetable:', error);
      toast.error(error.response?.data?.message || 'Failed to delete timetable');
    } finally {
      setDeleting(false);
    }
  };

  const deleteClassTimetable = async (id) => {
    if (!window.confirm('Are you sure you want to delete this timetable?')) return;
    try {
      await api.delete(`/timetable/class/${id}`);
      toast.success('Timetable deleted successfully');
      fetchClassTimetables();
    } catch (error) {
      console.error('Error deleting timetable:', error);
      toast.error('Failed to delete timetable');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Timetable Management</h1>

        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('staff')}
            className={`px-6 py-3 font-medium transition-all ${
              activeTab === 'staff'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Staff Timetable
            </div>
          </button>
          <button
            onClick={() => setActiveTab('class')}
            className={`px-6 py-3 font-medium transition-all ${
              activeTab === 'class'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5" />
              Class Timetable
            </div>
          </button>
        </div>

        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Upload Staff Timetable</h2>
              <form onSubmit={handleStaffSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Select Staff Member</label>
                  <select
                    value={staffForm.staff_id}
                    onChange={(e) => setStaffForm({ ...staffForm, staff_id: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select Staff</option>
                    {staffList.map((staff) => (
                      <option key={staff._id} value={staff._id}>
                        {staff.name} - {staff.department?.name || 'N/A'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Upload Timetable (PDF/Image)</label>
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/jpg"
                    onChange={handleStaffFileChange}
                    className="input-field"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center gap-2"
                >
                  <Upload className="w-5 h-5" />
                  {loading ? 'Uploading...' : 'Upload Timetable'}
                </button>
              </form>
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Staff Timetables</h2>
              {staffTimetables.length === 0 ? (
                <p className="text-gray-500">No staff timetables uploaded yet.</p>
              ) : (
                <div className="space-y-4">
                  {staffTimetables.map((timetable) => (
                    <div
                      key={timetable._id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                          <Calendar className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {timetable.staff_id?.name || 'Unknown Staff'}
                          </p>
                          <p className="text-sm text-gray-500">
                            {timetable.staff_id?.designation || 'N/A'} - {timetable.staff_id?.department?.name || 'N/A'}
                          </p>
                          {timetable.created_by && (
                            <p className="text-sm text-gray-400">
                              Uploaded by: {timetable.created_by.name || 'HOD'}
                            </p>
                          )}
                          <p className="text-sm text-gray-500">
                            Updated: {new Date(timetable.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={`/${timetable.timetable_file}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Eye className="w-5 h-5" />
                        </a>
                        <button
                          disabled={deleting}
                          onClick={() => deleteStaffTimetable(timetable._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'class' && (
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Upload Class Timetable</h2>
              <form onSubmit={handleClassSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Course Type</label>
                    <select
                      value={classForm.courseType}
                      onChange={(e) => setClassForm({ ...classForm, courseType: e.target.value, year: '' })}
                      className="input-field"
                    >
                      <option value="UG">UG</option>
                      <option value="PG">PG</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Year</label>
                    <select
                      value={classForm.year}
                      onChange={(e) => setClassForm({ ...classForm, year: e.target.value })}
                      className="input-field"
                    >
                      <option value="">Select Year</option>
                      {yearOptions[classForm.courseType].map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Upload Timetable (PDF/Image)</label>
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/jpg"
                    onChange={handleClassFileChange}
                    className="input-field"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center gap-2"
                >
                  <Upload className="w-5 h-5" />
                  {loading ? 'Uploading...' : 'Upload Timetable'}
                </button>
              </form>
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Class Timetables</h2>
              {classTimetables.length === 0 ? (
                <p className="text-gray-500">No class timetables uploaded yet.</p>
              ) : (
                <div className="space-y-4">
                  {classTimetables.map((timetable) => (
                    <div
                      key={timetable._id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                          <BookOpen className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {timetable.courseType} - {timetable.year}
                          </p>
                          <p className="text-sm text-gray-500">
                            Updated: {new Date(timetable.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={`/${timetable.timetable_file}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Eye className="w-5 h-5" />
                        </a>
                        <button
                          onClick={() => deleteClassTimetable(timetable._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
