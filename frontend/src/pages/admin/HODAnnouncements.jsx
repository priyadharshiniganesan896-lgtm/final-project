import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, FileText, Image, Video, File } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

export default function HODAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    linkUrl: ''
  });
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [currentMediaType, setCurrentMediaType] = useState(null);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data } = await api.get('/hod-announcements');
      setAnnouncements(data);
    } catch (error) {
      toast.error('Failed to fetch announcements');
    }
  };

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data);
    } catch (error) {
      console.error('Failed to fetch departments');
    }
  };

  const handleDeptSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/departments', deptFormData);
      toast.success('Department created');
      setShowDeptModal(false);
      setDeptFormData({ courseType: '', course: '', branch: '', departmentCode: '' });
      fetchDepartments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create department');
    }
  };

  const handleDeptDelete = async (id) => {
    if (window.confirm('Delete this department?')) {
      try {
        await api.delete(`/departments/${id}`);
        toast.success('Department deleted');
        fetchDepartments();
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'video/mp4', 'video/webm'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Invalid file type. Allowed: jpg, png, pdf, mp4');
        return;
      }
      setMediaFile(file);
      setMediaPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!formData.content.trim()) {
      toast.error('Content is required');
      return;
    }

    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('content', formData.content);
      submitData.append('linkUrl', formData.linkUrl);
      if (mediaFile) {
        submitData.append('media', mediaFile);
      }

      if (editingId) {
        await api.put(`/hod-announcements/${editingId}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Announcement updated');
      } else {
        await api.post('/hod-announcements', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Announcement created');
      }

      resetForm();
      fetchAnnouncements();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save announcement');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (announcement) => {
    setEditingId(announcement._id);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      linkUrl: announcement.linkUrl || ''
    });
    setCurrentMediaType(announcement.mediaType);
    if (announcement.mediaUrl) {
      setMediaPreview(`${BACKEND_URL}${announcement.mediaUrl}`);
    }
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this announcement?')) {
      try {
        await api.delete(`/hod-announcements/${id}`);
        toast.success('Announcement deleted');
        fetchAnnouncements();
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  const resetForm = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({ title: '', content: '', linkUrl: '' });
    setMediaFile(null);
    setMediaPreview(null);
    setCurrentMediaType(null);
  };

  const getMediaIcon = (type) => {
    switch (type) {
      case 'image': return <Image className="w-4 h-4" />;
      case 'video': return <Video className="w-4 h-4" />;
      case 'pdf': return <File className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">HOD Announcement Management</h1>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> New Announcement
          </button>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">S.No</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Content</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Media</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Link</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {announcements.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-gray-500">No announcements found</td>
                </tr>
              ) : (
                announcements.map((announcement, index) => (
                  <motion.tr
                    key={announcement._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">{index + 1}</td>
                    <td className="px-6 py-4 font-medium text-gray-900 max-w-xs truncate">{announcement.title}</td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{announcement.content}</td>
                    <td className="px-6 py-4">
                      {announcement.mediaUrl ? (
                        <div className="flex items-center gap-2">
                          {getMediaIcon(announcement.mediaType)}
                          <span className="text-xs capitalize">{announcement.mediaType}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {announcement.linkUrl ? (
                        <a
                          href={announcement.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-xs underline"
                        >
                          View Link
                        </a>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{announcement.department?.branch || 'All'}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {new Date(announcement.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(announcement)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(announcement._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
              onClick={resetForm}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between p-6 border-b">
                  <h2 className="text-xl font-bold">{editingId ? 'Edit Announcement' : 'New Announcement'}</h2>
                  <button onClick={resetForm} className="p-2 hover:bg-gray-100 rounded-lg">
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
                      placeholder="Enter announcement title"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
                    <textarea
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="input-field min-h-[120px]"
                      placeholder="Enter announcement content"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Media Upload (jpg, png, pdf, mp4)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,video/mp4,video/webm"
                      onChange={handleFileChange}
                      className="input-field file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {mediaPreview && (
                      <div className="mt-3 relative inline-block">
                        {mediaFile || mediaPreview.startsWith('blob:') ? (
                          <img src={mediaPreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg border" />
                        ) : currentMediaType === 'pdf' ? (
                          <div className="w-32 h-32 flex items-center justify-center bg-red-50 rounded-lg border border-red-200">
                            <File className="w-8 h-8 text-red-500" />
                          </div>
                        ) : currentMediaType === 'video' ? (
                          <video src={mediaPreview} className="w-32 h-32 object-cover rounded-lg border" />
                        ) : (
                          <img src={mediaPreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg border" />
                        )}
                        <button
                          type="button"
                          onClick={() => { setMediaFile(null); setMediaPreview(null); setCurrentMediaType(null); }}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Link (External URL)
                    </label>
                    <input
                      type="url"
                      value={formData.linkUrl}
                      onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                      className="input-field"
                      placeholder="https://example.com or https://drive.google.com/..."
                    />
                    <p className="text-xs text-gray-500 mt-1">Add a link to Google Drive, external website, PDF, etc.</p>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
                    <button type="submit" disabled={loading} className="btn-primary">
                      {loading ? 'Saving...' : (editingId ? 'Update' : 'Save')}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
