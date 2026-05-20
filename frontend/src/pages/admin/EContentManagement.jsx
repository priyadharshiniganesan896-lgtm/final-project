import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FileUp, FileText, Image, Video, Trash2, X, Download, Eye, Pencil, Link } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

export default function AdminEContent() {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(null);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchContents();
    fetchDepartments();
  }, []);

  const fetchContents = async () => {
    try {
      const { data } = await api.get('/econtent');
      setContents(data);
    } catch (error) {
      toast.error('Failed to fetch e-contents');
    } finally {
      setLoading(false);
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

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getMediaIcon = (type) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-5 h-5" />;
      case 'image':
        return <Image className="w-5 h-5" />;
      case 'video':
        return <Video className="w-5 h-5" />;
      default:
        return <Link className="w-5 h-5" />;
    }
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
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 flex items-center justify-center shadow-lg">
            <FileUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">E-Content Management</h1>
            <p className="text-gray-500 text-sm">Manage study materials uploaded by staff</p>
          </div>
        </div>

        {contents.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No e-contents found</p>
            <p className="text-gray-400 text-sm mt-1">Staff will upload study materials here</p>
          </div>
        ) : (
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Title</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Department</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Uploaded By</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contents.map((content, index) => (
                    <motion.tr
                      key={content._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-800 line-clamp-1">{content.title}</p>
                          {content.subject && (
                            <p className="text-xs text-blue-600">{content.subject.subjectName}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${getMediaColor(content.mediaType)}`}>
                          {getMediaIcon(content.mediaType)}
                          {content.mediaType.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {content.department?.branch || 'All Departments'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {content.uploadedBy?.name || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(content.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setViewModal(content)}
                            className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {content.mediaUrl && content.mediaType !== 'link' && (
                            <a
                              href={`${BACKEND_URL}${content.mediaUrl}`}
                              download
                              className="p-2 hover:bg-green-50 text-green-600 rounded-lg transition-colors"
                              title="Download"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            onClick={() => handleDelete(content._id)}
                            className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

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
