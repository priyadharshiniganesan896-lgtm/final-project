import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { FileUp, FileText, Image, Video, X, Download, ExternalLink, Link } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

export default function StudentEContent() {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchContents();
  }, []);

  const fetchContents = async () => {
    try {
      const { data } = await api.get('/econtent');
      setContents(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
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
        return <FileText className="w-6 h-6" />;
      case 'image':
        return <Image className="w-6 h-6" />;
      case 'video':
        return <Video className="w-6 h-6" />;
      default:
        return <Link className="w-6 h-6" />;
    }
  };

  const getMediaColor = (type) => {
    const colors = {
      pdf: 'from-red-500 to-red-600',
      image: 'from-blue-500 to-blue-600',
      video: 'from-purple-500 to-purple-600',
      link: 'from-green-500 to-green-600'
    };
    return colors[type] || 'from-gray-500 to-gray-600';
  };

  const filteredContents = filter === 'all' 
    ? contents 
    : contents.filter(c => c.mediaType === filter);

  const mediaTypes = ['all', 'pdf', 'image', 'video', 'link'];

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
            <h1 className="text-2xl font-bold text-gray-800">Study Materials</h1>
            <p className="text-gray-500 text-sm">Download and view study materials</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {mediaTypes.map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === type
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {type === 'all' ? 'All' : type.toUpperCase()}
            </button>
          ))}
        </div>

        {filteredContents.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No study materials available</p>
            <p className="text-gray-400 text-sm mt-1">Check back later for updates</p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">S.No</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Title</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Subject</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Type</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Uploaded By</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Date</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContents.map((content, index) => (
                    <tr key={content._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{index + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${getMediaColor(content.mediaType)} flex items-center justify-center text-white`}>
                            {getMediaIcon(content.mediaType)}
                          </div>
                          <span className="font-medium text-gray-800">{content.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {content.subject ? `${content.subject.subjectCode} - ${content.subject.subjectName}` : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          content.mediaType === 'pdf' ? 'bg-red-100 text-red-700' :
                          content.mediaType === 'image' ? 'bg-blue-100 text-blue-700' :
                          content.mediaType === 'video' ? 'bg-purple-100 text-purple-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {content.mediaType.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{content.uploadedBy?.name || '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(content.createdAt)}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setViewModal(content)}
                          className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          View
                        </button>
                      </td>
                    </tr>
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
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
            onClick={() => setViewModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-violet-50 to-purple-50">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{viewModal.title}</h2>
                  {viewModal.subject && (
                    <p className="text-sm text-blue-600">
                      {viewModal.subject.subjectCode} - {viewModal.subject.subjectName}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setViewModal(null)}
                  className="p-2 hover:bg-white rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>

              <div className="p-6 overflow-auto max-h-[calc(90vh-120px)]">
                {viewModal.description && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                    <p className="text-gray-600">{viewModal.description}</p>
                  </div>
                )}

                {viewModal.mediaType === 'pdf' && viewModal.mediaUrl && (
                  <iframe
                    src={`${BACKEND_URL}${viewModal.mediaUrl}`}
                    className="w-full h-[60vh] rounded-xl border"
                    title="PDF Viewer"
                  />
                )}

                {viewModal.mediaType === 'image' && viewModal.mediaUrl && (
                  <img
                    src={`${BACKEND_URL}${viewModal.mediaUrl}`}
                    alt={viewModal.title}
                    className="w-full rounded-xl"
                  />
                )}

                {viewModal.mediaType === 'video' && viewModal.mediaUrl && (
                  <video
                    src={`${BACKEND_URL}${viewModal.mediaUrl}`}
                    controls
                    className="w-full rounded-xl"
                  />
                )}

                {viewModal.mediaType === 'link' && viewModal.mediaUrl && (
                  <div className="text-center py-8">
                    <a
                      href={viewModal.mediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-3"
                    >
                      <ExternalLink className="w-5 h-5" /> Open External Resource
                    </a>
                  </div>
                )}
              </div>

              {viewModal.mediaUrl && viewModal.mediaType !== 'link' && (
                <div className="p-6 border-t bg-gray-50">
                  <a
                    href={`${BACKEND_URL}${viewModal.mediaUrl}`}
                    download
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download
                  </a>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
