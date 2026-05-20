import { useState, useEffect, useRef } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Image, X, Upload, GripVertical } from 'lucide-react';

export default function DepartmentGalleryManagement() {
  const [academicDepartments, setAcademicDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [galleryEditingId, setGalleryEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);
  const fileInputRef = useRef(null);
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
    if (selectedDept) {
      fetchGallery(selectedDept);
    }
  }, [selectedDept]);

  const fetchAcademicDepartments = async () => {
    try {
      const res = await api.get('/website/academic-departments');
      setAcademicDepartments(res.data);
      if (res.data.length > 0) {
        setSelectedDept(res.data[0]._id);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGallery = async (deptId) => {
    try {
      const res = await api.get(`/website/department-gallery/${deptId}`);
      setGallery(res.data);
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

  const handleGallerySubmit = async (e) => {
    e.preventDefault();
    try {
      if (galleryEditingId) {
        await api.put(`/website/department-gallery/${galleryEditingId}`, galleryFormData);
        toast.success('Gallery item updated');
      } else {
        await api.post(`/website/department-gallery/${selectedDept}`, galleryFormData);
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

    try {
      await api.post(`/website/department-gallery/${selectedDept}/bulk`, {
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

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Department Management</h1>
          <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Add Department
          </button>
        </div>

        {/* Department List */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Academic Departments</h2>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">S.No</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {academicDepartments.length === 0 ? (
                <tr><td colSpan="4" className="px-4 py-8 text-center text-gray-500">No departments found</td></tr>
              ) : (
                academicDepartments.map((dept, index) => (
                  <tr 
                    key={dept._id} 
                    className={`hover:bg-gray-50 cursor-pointer ${selectedDept === dept._id ? 'bg-indigo-50' : ''}`}
                    onClick={() => setSelectedDept(dept._id)}
                  >
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 font-medium">{dept.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs ${dept.type === 'Arts' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                        {dept.type}
                      </span>
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(dept)} className="text-blue-600 hover:text-blue-800">
                          <Pencil className="w-5 h-5" />
                        </button>
                        <button onClick={() => handleDelete(dept._id)} className="text-red-600 hover:text-red-800">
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

        {/* Department Gallery */}
        {selectedDept && (
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                Gallery - {academicDepartments.find(d => d._id === selectedDept)?.name}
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
                      src={item.image?.startsWith('http') ? item.image : `http://localhost:5000${item.image}`} 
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
      </div>

      {/* Department Form Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Department' : 'Add Department'}</h2>
                  <p className="text-indigo-100 text-sm">{editingId ? 'Update department details' : 'Create a new department'}</p>
                </div>
                <button onClick={() => setShowModal(false)} className="text-white hover:text-indigo-200">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  placeholder="e.g., Department of Computer Science"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Type <span className="text-red-500">*</span></label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  required
                >
                  <option value="Arts">Arts</option>
                  <option value="Science">Science</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  rows={3}
                  placeholder="Brief description of the department"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Overview</label>
                <textarea
                  value={formData.overview}
                  onChange={(e) => setFormData({...formData, overview: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  rows={3}
                  placeholder="Overview of the department"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Vision</label>
                <textarea
                  value={formData.vision}
                  onChange={(e) => setFormData({...formData, vision: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  rows={2}
                  placeholder="Vision statement"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Mission</label>
                <textarea
                  value={formData.mission}
                  onChange={(e) => setFormData({...formData, mission: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  rows={2}
                  placeholder="Mission statement"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 btn-primary py-2.5">{editingId ? 'Update Department' : 'Save Department'}</button>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="flex-1 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                >
                  Cancel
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
                      src={galleryFormData.image?.startsWith('http') ? galleryFormData.image : `http://localhost:5000${galleryFormData.image}`} 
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
    </Layout>
  );
}
