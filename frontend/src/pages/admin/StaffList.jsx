import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Pencil, Eye, Check, Printer } from 'lucide-react';
import { patterns, messages } from '../../utils/validation';

export default function StaffList() {
  const navigate = useNavigate();
  const classOptions = ['UG - Year 1', 'UG - Year 2', 'UG - Year 3', 'PG - Year 1', 'PG - Year 2'];
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [departmentSubjects, setDepartmentSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    dob: '',
    role: 'faculty',
    department: '',
    assignedSubject: '',
    assignedClass: '',
    email: '',
    phone: '',
    address: '',
    photo: '',
    displayOnWebsite: false
  });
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

  const fetchDepartmentSubjects = async (departmentId) => {
    if (!departmentId) {
      setDepartmentSubjects([]);
      return;
    }
    try {
      const { data } = await api.get('/subjects', { params: { department: departmentId } });
      setDepartmentSubjects(data);
    } catch (error) {
      setDepartmentSubjects([]);
      toast.error('Failed to fetch subjects for selected department');
    }
  };

  const handleRoleChange = async (role) => {
    const isTeachingRole = role === 'faculty' || role === 'hod';
    const nextData = {
      ...formData,
      role,
      department: isTeachingRole ? formData.department : '',
      assignedSubject: '',
      assignedClass: isTeachingRole ? formData.assignedClass : ''
    };
    setFormData(nextData);
    if (!isTeachingRole) {
      setDepartmentSubjects([]);
      return;
    }
    if (nextData.department) {
      await fetchDepartmentSubjects(nextData.department);
    }
  };

  const handleDepartmentChange = async (departmentId) => {
    setFormData((prev) => ({
      ...prev,
      department: departmentId,
      assignedSubject: ''
    }));
    await fetchDepartmentSubjects(departmentId);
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
      setFormData({
        name: '',
        designation: '',
        dob: '',
        role: 'faculty',
        department: '',
        assignedSubject: '',
        assignedClass: '',
        email: '',
        phone: '',
        address: '',
        photo: '',
        displayOnWebsite: false
      });
      setPhotoFile(null);
      setDepartmentSubjects([]);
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
      assignedSubject: member.assignedSubject?._id || '',
      assignedClass: member.assignedClass || '',
      email: member.email,
      phone: member.phone,
      address: member.address,
      photo: member.photo || '',
      displayOnWebsite: member.displayOnWebsite || false
    });
    if (member.department?._id && (member.role === 'faculty' || member.role === 'hod')) {
      fetchDepartmentSubjects(member.department._id);
    } else {
      setDepartmentSubjects([]);
    }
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
          <div className="flex gap-2">
            <button onClick={() => navigate('/admin/reports/staff')} className="btn-secondary flex items-center gap-2">
              <Printer className="w-5 h-5" /> Print Report
            </button>
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" /> Add Staff
            </button>
          </div>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Staff ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Designation</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Website</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {staff.map((member) => (
                <tr key={member._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-semibold">{member.userId}</td>
                  <td className="px-6 py-4">{member.name}</td>
                  <td className="px-6 py-4 uppercase">{member.role === 'hod' ? 'HOD' : member.role}</td>
                  <td className="px-6 py-4">{member.designation}</td>
                  <td className="px-6 py-4">{member.role === 'librarian' ? 'Librarian' : member.department?.branch || member.facultyDepartment || '-'}</td>
                  <td className="px-6 py-4">{member.phone}</td>
                  <td className="px-6 py-4">
                    {member.displayOnWebsite ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Yes</span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">No</span>
                    )}
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button onClick={() => handleView(member)} className="text-green-600 hover:text-green-800" title="View">
                      <Eye className="w-5 h-5" />
                    </button>
                    <button onClick={() => handleEdit(member)} className="text-blue-600 hover:text-blue-800" title="Edit">
                      <Pencil className="w-5 h-5" />
                    </button>
                    <button onClick={() => navigate(`/admin/staff/print/${member._id}`)} className="text-purple-600 hover:text-purple-800" title="Print Profile">
                      <Printer className="w-5 h-5" />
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
                      onChange={(e) => handleRoleChange(e.target.value)} 
                      className="input-field" 
                      required
                    >
                      <option value="faculty">Faculty</option>
                      <option value="hod">HOD</option>
                      <option value="librarian">Librarian</option>
                    </select>
                  </div>
                  
                  {(formData.role === 'faculty' || formData.role === 'hod') && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Department *</label>
                      <select 
                        value={formData.department} 
                        onChange={(e) => handleDepartmentChange(e.target.value)} 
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

                <div className="flex items-center gap-3 pt-4">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.displayOnWebsite}
                      onChange={(e) => setFormData({ ...formData, displayOnWebsite: e.target.checked })}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    <span className="ml-3 text-sm font-medium text-gray-700">Display on Website</span>
                  </label>
                  <span className="text-xs text-gray-500">(Enable to show this staff member on the website)</span>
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
                      setFormData({
                        name: '',
                        designation: '',
                        dob: '',
                        role: 'faculty',
                        department: '',
                        assignedSubject: '',
                        assignedClass: '',
                        email: '',
                        phone: '',
                        address: '',
                        photo: '',
                        displayOnWebsite: false
                      });
                      setDepartmentSubjects([]);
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
                    <p className="text-lg">{viewData.role === 'hod' ? 'HOD' : viewData.role}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600">Department</label>
                    <p className="text-lg">{viewData.role === 'librarian' ? 'Librarian' : viewData.department?.branch || viewData.facultyDepartment || '-'}</p>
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
                  {(viewData.residentialAddress || viewData.address) && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-600">Residential Address</label>
                      <p className="text-lg">{viewData.residentialAddress || viewData.address}</p>
                    </div>
                  )}

                {(viewData.role === 'faculty' || viewData.role === 'hod') && (
                  <>
                    <div className="border-t pt-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">Faculty Profile Details</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-600">Department (Profile)</label>
                          <p className="text-lg">{viewData.facultyDepartment || viewData.department?.branch || '-'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-600">Experience - Other College</label>
                          <p className="text-lg">{viewData.experienceOtherCollege ?? 0} Years</p>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-600">Experience - In This College</label>
                          <p className="text-lg">{viewData.experienceInThisCollege ?? 0} Years</p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">Qualification</h3>
                      {Array.isArray(viewData.qualifications) && viewData.qualifications.length > 0 ? (
                        <div className="overflow-x-auto border rounded-lg">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-3 py-2 text-left">S.No</th>
                                <th className="px-3 py-2 text-left">Degree</th>
                                <th className="px-3 py-2 text-left">Discipline</th>
                                <th className="px-3 py-2 text-left">Institution</th>
                                <th className="px-3 py-2 text-left">Year</th>
                              </tr>
                            </thead>
                            <tbody>
                              {viewData.qualifications.map((row, index) => (
                                <tr key={`${row.degree || 'deg'}-${index}`} className="border-t">
                                  <td className="px-3 py-2">{index + 1}</td>
                                  <td className="px-3 py-2">{row.degree || '-'}</td>
                                  <td className="px-3 py-2">{row.discipline || '-'}</td>
                                  <td className="px-3 py-2">{row.institution || '-'}</td>
                                  <td className="px-3 py-2">{row.year || '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-gray-500">No qualification records.</p>
                      )}
                    </div>

                    <div className="border-t pt-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">Teaching Experience</h3>
                      {Array.isArray(viewData.teachingExperiences) && viewData.teachingExperiences.length > 0 ? (
                        <div className="overflow-x-auto border rounded-lg">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-3 py-2 text-left">S.No</th>
                                <th className="px-3 py-2 text-left">Level</th>
                                <th className="px-3 py-2 text-left">Number of Years</th>
                                <th className="px-3 py-2 text-left">From - To</th>
                              </tr>
                            </thead>
                            <tbody>
                              {viewData.teachingExperiences.map((row, index) => (
                                <tr key={`${row.level || 'lvl'}-${index}`} className="border-t">
                                  <td className="px-3 py-2">{index + 1}</td>
                                  <td className="px-3 py-2">{row.level || '-'}</td>
                                  <td className="px-3 py-2">{row.years ?? 0}</td>
                                  <td className="px-3 py-2">{row.fromTo || '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-gray-500">No teaching experience records.</p>
                      )}
                    </div>
                  </>
                )}
                </div>
              <div className="flex justify-end mt-6">
                <button onClick={() => navigate(`/admin/staff/print/${viewData._id}`)} className="btn-secondary px-8 py-3 mr-3">
                  Print Profile
                </button>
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
