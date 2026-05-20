import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Image, X, Save, User, Building2, Eye, EyeOff, ChevronDown, ChevronUp, Upload } from 'lucide-react';

export default function AcademicDepartmentManagement() {
  const { user } = useAuth();
  const isHOD = user?.role === 'hod';
  const hodDepartment = user?.department;
  const hodDepartmentId = hodDepartment?._id || hodDepartment;
  const hodDepartmentName = typeof hodDepartment === 'object' ? hodDepartment.name || hodDepartment.branch : hodDepartment || user?.facultyDepartment;

  const [academicDepartments, setAcademicDepartments] = useState([]);
  const [adminDepartments, setAdminDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedDeptName, setSelectedDeptName] = useState('');
  const [staff, setStaff] = useState({ faculty: [], users: [] });
  const [gallery, setGallery] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showEditStaffModal, setShowEditStaffModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [galleryEditingId, setGalleryEditingId] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffFormData, setStaffFormData] = useState({});
  const [uploading, setUploading] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('staff');
  const galleryFileInputRef = useRef(null);
  const bulkFileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'Arts',
    description: '',
    overview: '',
    vision: '',
    mission: ''
  });

  const [aboutData, setAboutData] = useState({
    description: '',
    overview: '',
    vision: '',
    mission: ''
  });

  const [galleryFormData, setGalleryFormData] = useState({
    title: '',
    description: '',
    image: ''
  });

  const [bulkUploadData, setBulkUploadData] = useState({
    title: '',
    images: [],
    previewImages: []
  });

  useEffect(() => {
    fetchAcademicDepartments();
  }, []);

  useEffect(() => {
    if (selectedDept && academicDepartments.length > 0) {
      const dept = academicDepartments.find(d => d._id === selectedDept);
      if (dept) {
        setSelectedDeptName(dept.name);
        fetchStaff(dept.name);
        if (dept.isAcademic || isHOD) {
          fetchGallery(selectedDept);
          fetchDepartmentAbout(selectedDept);
        }
      }
    }
  }, [selectedDept, academicDepartments, isHOD]);

  const fetchAcademicDepartments = async () => {
    try {
      const [academicRes, adminRes] = await Promise.all([
        api.get('/website/academic-departments'),
        api.get('/website/departments')
      ]);
      
      const academic = academicRes.data.map(d => ({
        ...d,
        isAcademic: true,
        displayName: d.name
      }));
      
      const admin = adminRes.data.map(d => ({
        _id: `admin-${d._id}`,
        name: d.branch,
        type: d.courseType,
        isAcademic: false,
        displayName: `${d.branch} (${d.courseType} - ${d.course})`
      }));
      
      let allDepts = [...academic, ...admin];
      
      if (isHOD && (hodDepartmentId || hodDepartmentName)) {
        if (hodDepartmentId) {
          allDepts = allDepts.filter(d => {
            const deptId = d._id?.toString().replace('admin-', '');
            const adminId = d._id?.startsWith('admin-') ? d._id.replace('admin-', '') : null;
            return deptId === hodDepartmentId || adminId === hodDepartmentId;
          });
        }
        if (allDepts.length === 0 && hodDepartmentName) {
          const deptLower = hodDepartmentName.toLowerCase();
          allDepts = allDepts.filter(d => 
            d.name.toLowerCase().includes(deptLower) || 
            d.branch?.toLowerCase().includes(deptLower) ||
            d.displayName?.toLowerCase().includes(deptLower)
          );
        }
      }
      
      setAcademicDepartments(allDepts);
      setAdminDepartments(adminRes.data);
      
      if (allDepts.length > 0) {
        setSelectedDept(allDepts[0]._id);
        setSelectedDeptName(allDepts[0].name);
      }
    } catch (error) {
      console.error(error);
      try {
        const res = await api.get('/website/academic-departments');
        let academicDepts = res.data;
        
        if (isHOD && hodDepartmentName) {
          const deptLower = hodDepartmentName.toLowerCase();
          academicDepts = academicDepts.filter(d => 
            d.name.toLowerCase().includes(deptLower)
          );
        }
        
        setAcademicDepartments(academicDepts);
        if (academicDepts.length > 0) {
          setSelectedDept(academicDepts[0]._id);
          setSelectedDeptName(academicDepts[0].name);
        }
      } catch (err) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async (deptName) => {
    try {
      const res = await api.get(`/website/staff-by-department/${encodeURIComponent(deptName)}`);
      setStaff(res.data);
    } catch (error) {
      console.error('Error fetching staff:', error);
      try {
        const allStaffRes = await api.get('/staff');
        setStaff({ users: allStaffRes.data, faculty: [] });
      } catch (err) {
        console.error('Error fetching all staff:', err);
      }
    }
  };

  const fetchGallery = async (deptId) => {
    try {
      const actualDeptId = deptId.replace('admin-', '');
      const res = await api.get(`/website/department-gallery/${actualDeptId}`);
      setGallery(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchDepartmentAbout = async (deptId) => {
    try {
      const actualDeptId = deptId.replace('admin-', '');
      const res = await api.get(`/website/academic-departments/${actualDeptId}`);
      const dept = res.data;
      setAboutData({
        description: dept.description || '',
        overview: dept.overview || '',
        vision: dept.vision || '',
        mission: dept.mission || ''
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/website/academic-departments/${editingId}`, formData);
        toast.success('Department updated');
      } else {
        await api.post('/website/academic-departments', formData);
        toast.success('Department created');
      }
      setShowModal(false);
      resetForm();
      fetchAcademicDepartments();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleAboutSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/website/academic-departments/${selectedDept}`, aboutData);
      toast.success('Department information updated');
      setShowAboutModal(false);
      fetchAcademicDepartments();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleEdit = (dept) => {
    setEditingId(dept._id);
    setFormData({
      name: dept.name,
      type: dept.type,
      description: dept.description || '',
      overview: dept.overview || '',
      vision: dept.vision || '',
      mission: dept.mission || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try {
      await api.delete(`/website/academic-departments/${id}`);
      toast.success('Department deleted');
      fetchAcademicDepartments();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      type: 'Arts',
      description: '',
      overview: '',
      vision: '',
      mission: ''
    });
  };

  const handleToggleWebsiteDisplay = async (staffId, staffType) => {
    try {
      const currentStaff = staffType === 'user' 
        ? staff.users.find(s => s._id === staffId)
        : staff.faculty.find(s => s._id === staffId);
      
      const newValue = !currentStaff.displayOnWebsite && !currentStaff.showOnWebsite;
      
      if (staffType === 'user') {
        await api.put(`/website/staff/${staffId}/website-display`, { showOnWebsite: newValue });
      } else {
        await api.put(`/website/faculty/${staffId}`, { showOnWebsite: newValue });
      }
      
      toast.success(newValue ? 'Staff will show on website' : 'Staff hidden from website');
      fetchStaff(selectedDept);
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  const handleGallerySubmit = async (e) => {
    e.preventDefault();
    const deptId = selectedDept.replace('admin-', '');
    try {
      if (galleryEditingId) {
        await api.put(`/website/department-gallery/${galleryEditingId}`, galleryFormData);
        toast.success('Gallery item updated');
      } else {
        await api.post(`/website/department-gallery/${deptId}`, galleryFormData);
        toast.success('Gallery item added');
      }
      setShowGalleryModal(false);
      resetGalleryForm();
      fetchGallery(selectedDept);
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleGalleryEdit = (item) => {
    setGalleryEditingId(item._id);
    setGalleryFormData({
      title: item.title || '',
      description: item.description || '',
      image: item.image || ''
    });
    setShowGalleryModal(true);
  };

  const handleGalleryDelete = async (id) => {
    if (!window.confirm('Delete this gallery item?')) return;
    try {
      await api.delete(`/website/department-gallery/${id}`);
      toast.success('Gallery item deleted');
      fetchGallery(selectedDept);
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const resetGalleryForm = () => {
    setGalleryEditingId(null);
    setGalleryFormData({
      title: '',
      description: '',
      image: ''
    });
  };

  const handleGalleryImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('image', file);
      const res = await api.post('/upload', formDataUpload);
      setGalleryFormData({ ...galleryFormData, image: res.data.path });
      toast.success('Image uploaded');
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleBulkImageSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    const invalidFiles = files.filter(file => !validTypes.includes(file.type));
    
    if (invalidFiles.length > 0) {
      toast.error('Only JPG, JPEG, and PNG files are allowed');
      return;
    }

    setBulkUploading(true);
    try {
      const uploadedPaths = [];
      const previewUrls = [];

      for (const file of files) {
        const formDataUpload = new FormData();
        formDataUpload.append('image', file);
        const res = await api.post('/upload', formDataUpload);
        uploadedPaths.push(res.data.path);
        previewUrls.push(URL.createObjectURL(file));
      }

      setBulkUploadData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedPaths],
        previewImages: [...prev.previewImages, ...previewUrls]
      }));

      toast.success(`${files.length} images uploaded successfully`);
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setBulkUploading(false);
    }
  };

  const handleRemoveBulkImage = (index) => {
    setBulkUploadData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
      previewImages: prev.previewImages.filter((_, i) => i !== index)
    }));
  };

  const handleBulkUploadSubmit = async (e) => {
    e.preventDefault();
    if (bulkUploadData.images.length === 0) {
      toast.error('Please select at least one image');
      return;
    }

    const deptId = selectedDept.replace('admin-', '');

    try {
      await api.post(`/website/department-gallery/${deptId}/bulk`, {
        title: bulkUploadData.title,
        images: bulkUploadData.images
      });
      toast.success('Images uploaded successfully');
      setShowBulkUploadModal(false);
      setBulkUploadData({ title: '', images: [], previewImages: [] });
      fetchGallery(selectedDept);
    } catch (error) {
      toast.error('Failed to upload images');
    }
  };

  const resetBulkUploadForm = () => {
    setBulkUploadData({ title: '', images: [], previewImages: [] });
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    return `http://localhost:5000${imagePath}`;
  };

  const isStaffOnWebsite = (staffMember) => {
    return staffMember.displayOnWebsite === true || staffMember.showOnWebsite === true;
  };

  const handleEditStaff = (member) => {
    setEditingStaff(member);
    setStaffFormData({
      name: member.name || member.faculty_name || '',
      faculty_name: member.faculty_name || member.name || '',
      email: member.email || '',
      designation: member.designation || '',
      phone: member.phone || '',
      dob: member.dob || '',
      address: member.address || ''
    });
    setShowEditStaffModal(true);
  };

  const allStaff = [
    ...staff.users.map(s => ({ ...s, staffType: 'user', role: s.role })),
    ...staff.faculty.map(s => ({ ...s, staffType: 'faculty', role: s.role }))
  ].sort((a, b) => {
    if (a.role === 'HOD' && b.role !== 'HOD') return -1;
    if (a.role !== 'HOD' && b.role === 'HOD') return 1;
    return 0;
  });

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </Layout>
    );
  }

  const currentDept = academicDepartments.find(d => d._id === selectedDept);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">
            {isHOD ? `${hodDepartmentName || 'My Department'} - Department Management` : 'Academic Department Management'}
          </h1>
          {!isHOD && (
            <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" /> Add Department
            </button>
          )}
        </div>

        {/* Department Selection */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Select Department</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {academicDepartments.map((dept) => (
              <button
                key={dept._id}
                onClick={() => setSelectedDept(dept._id)}
                className={`p-4 rounded-xl text-left transition-all ${
                  selectedDept === dept._id
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                }`}
              >
                <div className="font-medium">{dept.name}</div>
                <div className={`text-sm ${selectedDept === dept._id ? 'text-indigo-100' : 'text-gray-500'}`}>
                  {dept.type}
                </div>
              </button>
            ))}
            {academicDepartments.length === 0 && (
              <div className="col-span-5 text-center py-8 text-gray-500">
                No departments found. Please add a department first.
              </div>
            )}
          </div>
        </div>

        {selectedDept && currentDept && (
          <>
            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200">
              <button
                onClick={() => setActiveTab('staff')}
                className={`px-4 py-3 font-medium transition-colors ${
                  activeTab === 'staff'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Staff Management
              </button>
              {(currentDept.isAcademic || isHOD) && (
                <>
                  <button
                    onClick={() => setActiveTab('about')}
                    className={`px-4 py-3 font-medium transition-colors ${
                      activeTab === 'about'
                        ? 'text-indigo-600 border-b-2 border-indigo-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    About Department
                  </button>
                  <button
                    onClick={() => setActiveTab('gallery')}
                    className={`px-4 py-3 font-medium transition-colors ${
                      activeTab === 'gallery'
                        ? 'text-indigo-600 border-b-2 border-indigo-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Department Gallery
                  </button>
                </>
              )}
            </div>

            {/* Staff Management Tab */}
            {activeTab === 'staff' && (
              <div className="card">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-xl font-bold">
                      Staff - {currentDept.displayName || currentDept.name}
                    </h2>
                    <p className="text-sm text-gray-500">
                      Toggle "Show on Website" to control which staff appear on the college website
                    </p>
                  </div>
                  {currentDept.isAcademic && !isHOD && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(currentDept)}
                        className="btn-secondary flex items-center gap-2"
                      >
                        <Pencil className="w-4 h-4" /> Edit Department
                      </button>
                      <button
                        onClick={() => handleDelete(currentDept._id)}
                        className="text-red-600 hover:text-red-800 px-3 py-2"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>

                {allStaff.length === 0 ? (
                  <div className="text-center py-12">
                    <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-medium text-gray-600">No staff found</h3>
                    <p className="text-gray-500 mt-2">
                      Add staff in the Staff section and assign them to this department.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left">Photo</th>
                          <th className="px-4 py-3 text-left">Staff Name</th>
                          <th className="px-4 py-3 text-left">Designation</th>
                          <th className="px-4 py-3 text-left">Role</th>
                          <th className="px-4 py-3 text-center">Show on Website</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allStaff.map((member) => (
                          <tr key={member._id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center overflow-hidden">
                                {member.photo ? (
                                  <img 
                                    src={getImageUrl(member.photo)} 
                                    alt={member.faculty_name || member.name} 
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <User className="w-6 h-6 text-white" />
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-medium">
                              {member.faculty_name || member.name}
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              {member.designation}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                member.role === 'HOD' || member.role === 'hod'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                {member.role === 'HOD' || member.role === 'hod' ? 'HOD' : 'Staff'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => handleToggleWebsiteDisplay(member._id, member.staffType)}
                                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                                  isStaffOnWebsite(member)
                                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                              >
                                {isStaffOnWebsite(member) ? (
                                  <>
                                    <Eye className="w-4 h-4" /> YES
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-4 h-4" /> NO
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* About Department Tab */}
            {activeTab === 'about' && (
              <div className="card">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold">
                    About {currentDept.name}
                  </h2>
                  <button
                    onClick={() => setShowAboutModal(true)}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Pencil className="w-4 h-4" /> Edit About
                  </button>
                </div>

                <div className="space-y-6">
                  {aboutData.description && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Description</h3>
                      <p className="text-gray-600 whitespace-pre-wrap">{aboutData.description}</p>
                    </div>
                  )}

                  {aboutData.overview && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Overview</h3>
                      <p className="text-gray-600 whitespace-pre-wrap">{aboutData.overview}</p>
                    </div>
                  )}

                  {aboutData.vision && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Vision</h3>
                      <p className="text-gray-600 whitespace-pre-wrap">{aboutData.vision}</p>
                    </div>
                  )}

                  {aboutData.mission && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Mission</h3>
                      <p className="text-gray-600 whitespace-pre-wrap">{aboutData.mission}</p>
                    </div>
                  )}

                  {!aboutData.description && !aboutData.overview && !aboutData.vision && !aboutData.mission && (
                    <div className="text-center py-12 text-gray-500">
                      <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <p>No about content added yet. Click "Edit About" to add content.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Gallery Tab */}
            {activeTab === 'gallery' && (
              <div className="card">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">
                    Gallery - {currentDept.name}
                  </h2>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { resetBulkUploadForm(); setShowBulkUploadModal(true); }} 
                      className="btn-secondary flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" /> Add Multiple Images
                    </button>
                    <button onClick={() => { resetGalleryForm(); setShowGalleryModal(true); }} className="btn-primary flex items-center gap-2">
                      <Plus className="w-5 h-5" /> Add Single Image
                    </button>
                  </div>
                </div>
                {gallery.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No gallery images added yet</p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {gallery.map((item) => (
                      <div key={item._id} className="relative group rounded-lg overflow-hidden">
                        <img 
                          src={getImageUrl(item.image)} 
                          alt={item.title} 
                          className="w-full h-32 object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleGalleryEdit(item)} 
                            className="p-2 bg-white rounded-full text-blue-600 hover:text-blue-800"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleGalleryDelete(item._id)} 
                            className="p-2 bg-white rounded-full text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {item.title && (
                          <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-sm p-2 truncate">
                            {item.title}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Department Form Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingId ? 'Edit Department' : 'Add Department'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Department Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="input-field"
                  required
                >
                  <option value="Arts">Arts</option>
                  <option value="Science">Science</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="input-field"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Overview</label>
                <textarea
                  value={formData.overview}
                  onChange={(e) => setFormData({...formData, overview: e.target.value})}
                  className="input-field"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Vision</label>
                <textarea
                  value={formData.vision}
                  onChange={(e) => setFormData({...formData, vision: e.target.value})}
                  className="input-field"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Mission</label>
                <textarea
                  value={formData.mission}
                  onChange={(e) => setFormData({...formData, mission: e.target.value})}
                  className="input-field"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Update' : 'Add'} Department</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* About Department Form Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Edit About - {currentDept?.name}</h2>
              <button onClick={() => setShowAboutModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAboutSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={aboutData.description}
                  onChange={(e) => setAboutData({...aboutData, description: e.target.value})}
                  className="input-field"
                  rows={3}
                  placeholder="Enter department description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Overview</label>
                <textarea
                  value={aboutData.overview}
                  onChange={(e) => setAboutData({...aboutData, overview: e.target.value})}
                  className="input-field"
                  rows={3}
                  placeholder="Enter department overview"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Vision</label>
                <textarea
                  value={aboutData.vision}
                  onChange={(e) => setAboutData({...aboutData, vision: e.target.value})}
                  className="input-field"
                  rows={2}
                  placeholder="Enter department vision"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Mission</label>
                <textarea
                  value={aboutData.mission}
                  onChange={(e) => setAboutData({...aboutData, mission: e.target.value})}
                  className="input-field"
                  rows={2}
                  placeholder="Enter department mission"
                />
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={() => setShowAboutModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gallery Form Modal */}
      {showGalleryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 rounded-t-xl">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">{galleryEditingId ? 'Edit Gallery Image' : 'Add Gallery Image'}</h2>
                  <p className="text-indigo-100 text-sm">{galleryEditingId ? 'Update image details' : 'Upload a new image'}</p>
                </div>
                <button onClick={() => setShowGalleryModal(false)} className="text-white hover:text-indigo-200">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <form onSubmit={handleGallerySubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
                <input
                  type="text"
                  value={galleryFormData.title}
                  onChange={(e) => setGalleryFormData({...galleryFormData, title: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  placeholder="e.g., Annual Day Celebration"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea
                  value={galleryFormData.description}
                  onChange={(e) => setGalleryFormData({...galleryFormData, description: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  rows={3}
                  placeholder="Add a description..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Image <span className="text-red-500">*</span></label>
                {galleryFormData.image && (
                  <div className="relative mb-3">
                    <img 
                      src={getImageUrl(galleryFormData.image)} 
                      alt="Preview" 
                      className="w-full h-48 object-cover rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => setGalleryFormData({...galleryFormData, image: ''})}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-gray-100 transition">
                  <input
                    type="file"
                    ref={galleryFileInputRef}
                    onChange={handleGalleryImageUpload}
                    accept="image/jpeg,image/jpg,image/png"
                    className="hidden"
                  />
                  <Image className="w-14 h-14 mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-600 font-medium mb-1">Click to upload an image</p>
                  <p className="text-sm text-gray-400 mb-4">Allowed formats: JPG, PNG, JPEG</p>
                  <button
                    type="button"
                    onClick={() => galleryFileInputRef.current?.click()}
                    className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                    disabled={uploading}
                  >
                    {uploading ? 'Uploading...' : 'Choose Image'}
                  </button>
                </div>
                <input
                  type="text"
                  value={galleryFormData.image}
                  onChange={(e) => setGalleryFormData({...galleryFormData, image: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition mt-3"
                  placeholder="Or enter image URL"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 btn-primary py-2.5">{galleryEditingId ? 'Update Image' : 'Save Image'}</button>
                <button 
                  type="button" 
                  onClick={() => setShowGalleryModal(false)} 
                  className="flex-1 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">Upload Multiple Images</h2>
                  <p className="text-indigo-100 text-sm">Select multiple images at once (JPG, PNG, JPEG)</p>
                </div>
                <button onClick={() => setShowBulkUploadModal(false)} className="text-white hover:text-indigo-200">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <form onSubmit={handleBulkUploadSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title (Optional)</label>
                <input
                  type="text"
                  value={bulkUploadData.title}
                  onChange={(e) => setBulkUploadData({...bulkUploadData, title: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  placeholder="e.g., Annual Day 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Upload Images <span className="text-red-500">*</span></label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-gray-100 transition">
                  <input
                    type="file"
                    ref={bulkFileInputRef}
                    onChange={handleBulkImageSelect}
                    accept="image/jpeg,image/jpg,image/png"
                    multiple
                    className="hidden"
                  />
                  <Upload className="w-14 h-14 mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-600 font-medium mb-1">Click to select multiple images</p>
                  <p className="text-sm text-gray-400 mb-4">Allowed formats: JPG, PNG, JPEG</p>
                  <button
                    type="button"
                    onClick={() => bulkFileInputRef.current?.click()}
                    className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                    disabled={bulkUploading}
                  >
                    {bulkUploading ? 'Uploading...' : 'Choose Files'}
                  </button>
                </div>
              </div>

              {/* Preview Grid */}
              {bulkUploadData.previewImages.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Selected Images ({bulkUploadData.previewImages.length})</p>
                  <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                    {bulkUploadData.previewImages.map((url, index) => (
                      <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200">
                        <img 
                          src={url} 
                          alt={`Preview ${index + 1}`} 
                          className="w-full h-24 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveBulkImage(index)}
                          className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-1 truncate">
                          Image {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button 
                  type="submit" 
                  className="flex-1 btn-primary py-2.5"
                  disabled={bulkUploadData.images.length === 0 || bulkUploading}
                >
                  Upload {bulkUploadData.images.length > 0 ? `(${bulkUploadData.images.length})` : ''} Images
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setShowBulkUploadModal(false);
                    resetBulkUploadForm();
                  }}
                  className="flex-1 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {showEditStaffModal && editingStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white rounded-t-xl">
              <h2 className="text-2xl font-bold">Edit Staff</h2>
              <button
                onClick={() => setShowEditStaffModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                const endpoint = editingStaff.staffType === 'user' 
                  ? `/website/staff/${editingStaff._id}` 
                  : `/website/faculty/${editingStaff._id}`;
                await api.put(endpoint, staffFormData);
                toast.success('Staff updated successfully');
                setShowEditStaffModal(false);
                fetchStaff(selectedDeptName);
              } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to update staff');
              }
            }} className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                  <input
                    type="text"
                    value={staffFormData.name || staffFormData.faculty_name || ''}
                    onChange={(e) => setStaffFormData({ ...staffFormData, name: e.target.value, faculty_name: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                  <input
                    type="email"
                    value={staffFormData.email || ''}
                    onChange={(e) => setStaffFormData({ ...staffFormData, email: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Designation *</label>
                  <input
                    type="text"
                    value={staffFormData.designation || ''}
                    onChange={(e) => setStaffFormData({ ...staffFormData, designation: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    value={staffFormData.phone || ''}
                    onChange={(e) => setStaffFormData({ ...staffFormData, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                  <input
                    type="date"
                    value={staffFormData.dob?.split('T')[0] || ''}
                    onChange={(e) => setStaffFormData({ ...staffFormData, dob: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    value={staffFormData.address || ''}
                    onChange={(e) => setStaffFormData({ ...staffFormData, address: e.target.value })}
                    className="input-field"
                    rows="2"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t">
                <button type="submit" className="flex-1 btn-primary">
                  Update Staff
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditStaffModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
