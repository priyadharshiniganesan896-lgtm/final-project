import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, Eye, Check } from 'lucide-react';
import { patterns, messages } from '../../utils/validation';

export default function StaffList() {
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ name: '', designation: '', dob: '', role: 'faculty', department: '', email: '', phone: '', address: '', photo: '' });
  const [errors, setErrors] = useState({});

  const validateField = (name, value) => {
    switch(name) {
      case 'name':
        return value && !patterns.name.test(value) ? messages.name : '';
      case 'email':
        return value && !patterns.email.test(value) ? messages.email : '';
      case 'phone':
        return value && !patterns.phone.test(value) ? messages.phone : '';
      default:
        return '';
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };
  const [photoFile, setPhotoFile] = useState(null);

  useEffect(() => {
    fetchStaff();
    fetchDepartments();
  }, []);

  const fetchStaff = async () => {
    try {
      const { data } = await api.get('/staff');
      setStaff(data);
    } catch (error) {
      toast.error('Failed to fetch staff');
    }
  };

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        submitData.append(key, formData[key]);
      });
      if (photoFile) {
        submitData.append('photo', photoFile);
      }

      if (editMode) {
        await api.put(`/staff/${editId}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Staff updated successfully');
      } else {
        const { data } = await api.post('/staff', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (data.emailSent) {
          toast.success('Staff created and email sent successfully!');
        } else {
          toast.success('Staff created but email failed to send');
        }
      }
      setShowModal(false);
      setEditMode(false);
      setEditId(null);
      setFormData({ name: '', designation: '', dob: '', role: 'faculty', department: '', email: '', phone: '', address: '', photo: '' });
      setPhotoFile(null);
      fetchStaff();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save staff');
    }
  };

  const handleEdit = (member) => {
    setEditMode(true);
    setEditId(member._id);
    setFormData({
      name: member.name,
      designation: member.designation,
      dob: member.dob?.split('T')[0] || '',
      role: member.role,
      department: member.department?._id || '',
      email: member.email,
      phone: member.phone,
      address: member.address,
      photo: member.photo || ''
    });
    setShowModal(true);
  };

  const handleView = (member) => {
    setViewData(member);
    setShowViewModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this staff member?')) {
      try {
        await api.delete(`/staff/${id}`);
        toast.success('Staff deleted');
        fetchStaff();
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Staff Management</h1>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Add Staff
          </button>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Staff ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Designation</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {staff.map((member) => (
                <tr key={member._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-semibold">{member.userId}</td>
                  <td className="px-6 py-4">{member.name}</td>
                  <td className="px-6 py-4">{member.designation}</td>
                  <td className="px-6 py-4">{member.role === 'librarian' ? 'Librarian' : member.department?.branch}</td>
                  <td className="px-6 py-4">{member.phone}</td>
                  <td className="px-6 py-4 flex gap-2">
                    <button onClick={() => handleView(member)} className="text-green-600 hover:text-green-800" title="View">
                      <Eye className="w-5 h-5" />
                    </button>
                    <button onClick={() => handleEdit(member)} className="text-blue-600 hover:text-blue-800" title="Edit">
                      <Edit className="w-5 h-5" />
                    </button>
                    <button onClick={() => handleDelete(member._id)} className="text-red-600 hover:text-red-800" title="Delete">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl p-8 w-full max-w-3xl m-4 max-h-[90vh] overflow-y-auto">
              <h2 className="text-3xl font-bold mb-6 text-gray-900">{editMode ? 'Edit Staff' : 'Add New Staff'}</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                    <input 
                      type="text" 
                      name="name"
                      placeholder="Enter full name" 
                      value={formData.name} 
                      onChange={handleInputChange} 
                      className="input-field" 
                      required 
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Designation *</label>
                    <select 
                      value={formData.designation} 
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })} 
                      className="input-field" 
                      required
                    >
                      <option value="">Select Designation</option>
                      <option value="Professor">Professor</option>
                      <option value="Associate Professor">Associate Professor</option>
                      <option value="Assistant Professor">Assistant Professor</option>
                      <option value="Lecturer">Lecturer</option>
                      <option value="Lab Assistant">Lab Assistant</option>
                      <option value="Librarian">Librarian</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth *</label>
                    <input 
                      type="date" 
                      value={formData.dob} 
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })} 
                      className="input-field" 
                      required 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Role *</label>
                    <select 
                      value={formData.role} 
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })} 
                      className="input-field" 
                      required
                    >
                      <option value="faculty">Faculty</option>
                      <option value="librarian">Librarian</option>
                    </select>
                  </div>
                  
                  {formData.role === 'faculty' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Department *</label>
                      <select 
                        value={formData.department} 
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })} 
                        className="input-field" 
                        required
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept._id} value={dept._id}>{dept.branch}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                    <input 
                      type="email" 
                      name="email"
                      placeholder="email@example.com" 
                      value={formData.email} 
                      onChange={handleInputChange} 
                      className="input-field" 
                      required 
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                    <input 
                      type="tel" 
                      name="phone"
                      placeholder="10-digit mobile number" 
                      value={formData.phone} 
                      onChange={handleInputChange} 
                      className="input-field" 
                      required 
                    />
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Photo</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => setPhotoFile(e.target.files[0])} 
                      className="input-field" 
                    />
                    {photoFile && (
                      <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <Check className="w-4 h-4" /> Photo selected: {photoFile.name}
                      </p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                  <textarea 
                    placeholder="Enter complete address" 
                    value={formData.address} 
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
                    className="input-field" 
                    rows="3"
                  />
                </div>
                
                <div className="flex gap-4 pt-4 border-t">
                  <button type="submit" className="btn-primary flex-1 py-3">
                    {editMode ? 'Update Staff' : 'Add Staff'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => { 
                      setShowModal(false); 
                      setEditMode(false); 
                      setEditId(null); 
                      setFormData({ name: '', designation: '', dob: '', role: 'faculty', department: '', email: '', phone: '', address: '' }); 
                    }} 
                    className="btn-secondary flex-1 py-3"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Modal */}
        {showViewModal && viewData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto">
              <h2 className="text-3xl font-bold mb-6">Staff Details</h2>
              
              {viewData.photo && (
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <img 
                      src={`http://localhost:5000/${viewData.photo}`} 
                      alt={viewData.name} 
                      className="w-40 h-40 rounded-full object-cover border-4 border-blue-500 shadow-lg" 
                    />
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Photo Uploaded
                    </div>
                  </div>
                </div>
              )}
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Staff ID</label>
                    <p className="text-lg">{viewData.userId}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Name</label>
                    <p className="text-lg">{viewData.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Designation</label>
                    <p className="text-lg">{viewData.designation}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Role</label>
                    <p className="text-lg capitalize">{viewData.role}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Department</label>
                    <p className="text-lg">{viewData.role === 'librarian' ? 'Librarian' : viewData.department?.branch}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Email</label>
                    <p className="text-lg">{viewData.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Phone</label>
                    <p className="text-lg">{viewData.phone}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Date of Birth</label>
                    <p className="text-lg">{viewData.dob ? new Date(viewData.dob).toLocaleDateString() : '-'}</p>
                  </div>
                </div>
                {viewData.address && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Address</label>
                    <p className="text-lg">{viewData.address}</p>
                  </div>
                )}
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
