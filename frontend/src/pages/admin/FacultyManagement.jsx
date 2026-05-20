import { useState, useEffect, useRef } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Image, X } from 'lucide-react';

const ARTS_CLASSES = ['BA Tamil', 'BA English', 'BCom', 'BBA', 'BA History', 'BA Economics'];
const SCIENCE_CLASSES = ['BSc CS', 'BSc Maths', 'BSc Physics', 'BSc Chemistry', 'BSc IT', 'BSc Bio'];
const DESIGNATIONS = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Head of Department'];

export default function FacultyManagement() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    faculty_name: '',
    designation: '',
    role: 'Staff',
    department_type: 'Arts',
    class_name: '',
    subject: '',
    photo: '',
    qualification: '',
    experience: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    fetchFaculty();
  }, []);

  const fetchFaculty = async () => {
    try {
      const res = await api.get('/website/faculty-all');
      setFaculty(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/website/faculty/${editingId}`, formData);
        toast.success('Faculty updated');
      } else {
        await api.post('/website/faculty', formData);
        toast.success('Faculty added');
      }
      setShowModal(false);
      resetForm();
      fetchFaculty();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      faculty_name: item.faculty_name,
      designation: item.designation,
      role: item.role || 'Staff',
      department_type: item.department_type,
      class_name: item.class_name,
      subject: item.subject,
      photo: item.photo || '',
      qualification: item.qualification || '',
      experience: item.experience || '',
      email: item.email || '',
      phone: item.phone || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this faculty member?')) return;
    try {
      await api.delete(`/website/faculty/${id}`);
      toast.success('Faculty deleted');
      fetchFaculty();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      faculty_name: '',
      designation: '',
      role: 'Staff',
      department_type: 'Arts',
      class_name: '',
      subject: '',
      photo: '',
      qualification: '',
      experience: '',
      email: '',
      phone: ''
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('image', file);
      const res = await api.post('/upload', formDataUpload);
      setFormData({ ...formData, photo: res.data.path });
      toast.success('Image uploaded');
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const filteredFaculty = filterType === 'all' 
    ? faculty 
    : faculty.filter(f => f.department_type === filterType);

  const classes = formData.department_type === 'Arts' ? ARTS_CLASSES : SCIENCE_CLASSES;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Faculty Management</h1>
          <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Add Faculty
          </button>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-lg ${filterType === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            All ({faculty.length})
          </button>
          <button
            onClick={() => setFilterType('Arts')}
            className={`px-4 py-2 rounded-lg ${filterType === 'Arts' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Arts ({faculty.filter(f => f.department_type === 'Arts').length})
          </button>
          <button
            onClick={() => setFilterType('Science')}
            className={`px-4 py-2 rounded-lg ${filterType === 'Science' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Science ({faculty.filter(f => f.department_type === 'Science').length})
          </button>
        </div>

        <div className="card">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Photo</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Designation</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Class</th>
                <th className="px-4 py-3 text-left">Subject</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="px-4 py-8 text-center">Loading...</td></tr>
              ) : filteredFaculty.length === 0 ? (
                <tr><td colSpan="8" className="px-4 py-8 text-center text-gray-500">No faculty found</td></tr>
              ) : (
                filteredFaculty.map((member) => (
                  <tr key={member._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold overflow-hidden">
                        {member.photo ? (
                          <img src={member.photo} alt={member.faculty_name} className="w-full h-full object-cover" />
                        ) : (
                          member.faculty_name.charAt(0)
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium">{member.faculty_name}</td>
                    <td className="px-4 py-3">{member.designation}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs ${member.role === 'HOD' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>
                        {member.role || 'Staff'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs ${member.department_type === 'Arts' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                        {member.department_type}
                      </span>
                    </td>
                    <td className="px-4 py-3">{member.class_name}</td>
                    <td className="px-4 py-3">{member.subject}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(member)} className="text-blue-600 hover:text-blue-800">
                          <Pencil className="w-5 h-5" />
                        </button>
                        <button onClick={() => handleDelete(member._id)} className="text-red-600 hover:text-red-800">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">{editingId ? 'Edit Faculty' : 'Add Faculty'}</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex justify-center mb-4">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-indigo-600 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
                      {formData.photo ? (
                        <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        formData.faculty_name ? formData.faculty_name.charAt(0) : '?'
                      )}
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-0 right-0 bg-indigo-600 text-white p-1 rounded-full"
                      disabled={uploading}
                    >
                      <Image className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Faculty Name *</label>
                  <input
                    type="text"
                    value={formData.faculty_name}
                    onChange={(e) => setFormData({...formData, faculty_name: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Designation *</label>
                    <select
                      value={formData.designation}
                      onChange={(e) => setFormData({...formData, designation: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="">Select Designation</option>
                      {DESIGNATIONS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Role *</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="Staff">Staff</option>
                      <option value="HOD">HOD (Head of Department)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Department Type *</label>
                    <select
                      value={formData.department_type}
                      onChange={(e) => setFormData({...formData, department_type: e.target.value, class_name: ''})}
                      className="input-field"
                      required
                    >
                      <option value="Arts">Arts</option>
                      <option value="Science">Science</option>
                    </select>
                  </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Class *</label>
                    <select
                      value={formData.class_name}
                      onChange={(e) => setFormData({...formData, class_name: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="">Select Class</option>
                      {classes.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Subject *</label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({...formData, subject: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Qualification</label>
                    <input
                      type="text"
                      value={formData.qualification}
                      onChange={(e) => setFormData({...formData, qualification: e.target.value})}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Experience</label>
                    <input
                      type="text"
                      value={formData.experience}
                      onChange={(e) => setFormData({...formData, experience: e.target.value})}
                      className="input-field"
                      placeholder="e.g., 5 years"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">{editingId ? 'Update' : 'Add'} Faculty</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
