import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FileUp, FileText, Image, Video, Trash2, Download, Eye, X, Plus, Link } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';
const mediaTypes = [
  { value: 'pdf', label: 'PDF Document', icon: FileText },
  { value: 'image', label: 'Image', icon: Image },
  { value: 'video', label: 'Video', icon: Video },
  { value: 'link', label: 'External Link', icon: Link }
];

export default function FacultyEContent() {
  const { user } = useAuth();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    mediaType: 'pdf',
    mediaUrl: '',
    description: '',
    academicYear: ''
  });

  useEffect(() => {
    fetchContents();
    fetchSubjects();
  }, []);

  const fetchContents = async () => {
    try {
      const { data } = await api.get('/econtent', {
        params: { department: user?.department }
      });
      setContents(data);
    } catch (error) {
      toast.error('Failed to fetch e-contents');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      // For faculty, only fetch their assigned subjects
      const { data } = await api.get('/marks/faculty/subjects', {
        params: { courseType: 'UG' }
      });
      setSubjects(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setUploading(true);
      
      if (formData.mediaType !== 'link' && !formData.mediaUrl) {
        toast.error('Please upload a file');
        return;
      }

      await api.post('/econtent', {
        ...formData,
        department: user?.department
      });

      toast.success('E-Content uploaded successfully');
      setShowModal(false);
      resetForm();
      fetchContents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload e-content');
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formDataUpload = new FormData();
    formDataUpload.append('image', file);

    try {
      setUploading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataUpload
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setFormData({ ...formData, mediaUrl: data.path });
      toast.success('File uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this e-content?')) return;
    try {
      await api.delete(`/econtent/${id}`);
      toast.success('E-Content deleted successfully');
      fetchContents();
    } catch (error) {
      toast.error('Failed to delete e-content');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      mediaType: 'pdf',
      mediaUrl: '',
      description: '',
      academicYear: ''
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getMediaIcon = (type) => {
    const mediaType = mediaTypes.find(m => m.value === type);
    const Icon = mediaType?.icon || FileText;
    return <Icon className="w-5 h-5" />;
  };

  const getMediaColor = (type) => {
    const colors = {
      pdf: 'bg-red-100 text-red-600',
      image: 'bg-blue-100 text-blue-600',
      video: 'bg-purple-100 text-purple-600',
      link: 'bg-green-100 text-green-600'
    };
    return colors[type] || 'bg-gray-100 text-gray-600';
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 flex items-center justify-center shadow-lg">
              <FileUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">E-Content Management</h1>
              <p className="text-gray-500 text-sm">Upload study materials for students</p>
            </div>
          </div>
          <button
            onClick={() => { resetForm(); setShowModal(true); }}
            className="btn-primary flex items-center gap-2 w-fit"
          >
            <Plus className="w-5 h-5" />
            Upload E-Content
          </button>
        </div>

        {contents.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No e-contents found</p>
            <p className="text-gray-400 text-sm mt-1">Click "Upload E-Content" to add study materials</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contents.map((content, index) => (
              <motion.div
                key={content._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card hover:shadow-xl transition-all duration-300 border border-gray-100"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getMediaColor(content.mediaType)}`}>
                    {getMediaIcon(content.mediaType)}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setViewModal(content)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(content._id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-gray-800 mb-2 line-clamp-2">{content.title}</h3>
                {content.description && (
                  <p className="text-gray-500 text-sm mb-3 line-clamp-2">{content.description}</p>
                )}
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{content.uploadedBy?.name}</span>
                  <span>{formatDate(content.createdAt)}</span>
                </div>

                {content.mediaUrl && (
                  <a
                    href={content.mediaType === 'link' ? content.mediaUrl : `${BACKEND_URL}${content.mediaUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center justify-center gap-2 w-full py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    {content.mediaType === 'link' ? 'Open Link' : 'Download'}
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-bold text-gray-800">Upload E-Content</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Unit 1 - Introduction Notes"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Media Type *</label>
                  <div className="grid grid-cols-4 gap-2">
                    {mediaTypes.map((type) => {
                      const Icon = type.icon;
                      return (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, mediaType: type.value, mediaUrl: '' })}
                          className={`p-3 rounded-lg border-2 flex flex-col items-center gap-1 transition-all ${
                            formData.mediaType === type.value
                              ? 'border-blue-500 bg-blue-50 text-blue-600'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-xs">{type.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formData.mediaType === 'link' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">External Link *</label>
                    <input
                      type="url"
                      value={formData.mediaUrl}
                      onChange={(e) => setFormData({ ...formData, mediaUrl: e.target.value })}
                      className="input-field"
                      placeholder="https://example.com/resource"
                      required
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Upload {formData.mediaType.toUpperCase()} *
                    </label>
                    <input
                      type="file"
                      accept={
                        formData.mediaType === 'pdf' ? '.pdf' :
                        formData.mediaType === 'image' ? 'image/*' :
                        formData.mediaType === 'video' ? 'video/*' : '*'
                      }
                      onChange={handleFileUpload}
                      className="input-field"
                    />
                    {formData.mediaUrl && (
                      <p className="text-green-600 text-sm mt-1">File uploaded successfully!</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="input-field"
                    placeholder="e.g., 2025-2026"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field"
                    rows={3}
                    placeholder="Optional description"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {uploading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <FileUp className="w-4 h-4" /> Upload
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setViewModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-bold text-gray-800">{viewModal.title}</h2>
                <button
                  onClick={() => setViewModal(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                {viewModal.description && (
                  <p className="text-gray-600 mb-4">{viewModal.description}</p>
                )}
                {viewModal.mediaType === 'pdf' && viewModal.mediaUrl && (
                  <iframe
                    src={`${BACKEND_URL}${viewModal.mediaUrl}`}
                    className="w-full h-96 rounded-lg"
                    title="PDF Viewer"
                  />
                )}
                {viewModal.mediaType === 'image' && viewModal.mediaUrl && (
                  <img
                    src={`${BACKEND_URL}${viewModal.mediaUrl}`}
                    alt={viewModal.title}
                    className="w-full rounded-lg"
                  />
                )}
                {viewModal.mediaType === 'video' && viewModal.mediaUrl && (
                  <video
                    src={`${BACKEND_URL}${viewModal.mediaUrl}`}
                    controls
                    className="w-full rounded-lg"
                  />
                )}
                {viewModal.mediaType === 'link' && viewModal.mediaUrl && (
                  <a
                    href={viewModal.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    <Link className="w-4 h-4" /> Open Link
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
