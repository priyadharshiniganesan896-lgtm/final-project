import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { Calendar, Image, Video, File, X, ChevronDown, ChevronUp, Megaphone, Clock, Building2, ExternalLink } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

export default function HODAnnouncementsView({ limit = 5, showFilter = true }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [viewModal, setViewModal] = useState(null);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [selectedDepartment]);

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data);
    } catch (error) {
      console.error('Failed to fetch departments');
    }
  };

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedDepartment) params.append('department', selectedDepartment);
      params.append('limit', '50');
      
      const { data } = await api.get(`/hod-announcements?${params.toString()}`);
      setAnnouncements(data);
    } catch (error) {
      console.error('Failed to fetch announcements');
    } finally {
      setLoading(false);
    }
  };

  const getMediaPreview = (announcement) => {
    if (!announcement.mediaUrl) return null;
    
    const url = `${BACKEND_URL}${announcement.mediaUrl}`;
    
    switch (announcement.mediaType) {
      case 'image':
        return (
          <div className="mt-4">
            <img 
              src={url} 
              alt={announcement.title} 
              className="max-w-full h-56 object-cover rounded-xl cursor-pointer hover:opacity-90 transition-opacity shadow-md"
              onClick={() => setViewModal({ type: 'image', url })}
            />
          </div>
        );
      case 'video':
        return (
          <div className="mt-4">
            <video 
              src={url} 
              controls 
              className="max-w-full h-56 rounded-xl cursor-pointer shadow-md"
              onClick={() => setViewModal({ type: 'video', url })}
            />
          </div>
        );
      case 'pdf':
        return (
          <div className="mt-4">
            <a 
              href={url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 bg-red-50 rounded-xl hover:bg-red-100 transition-colors border border-red-100"
            >
              <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                <File className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-red-800 font-semibold">View PDF Document</p>
                <p className="text-red-500 text-sm">Click to open in new tab</p>
              </div>
            </a>
          </div>
        );
      default:
        return null;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now - past;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return formatDate(date);
  };

  const truncateContent = (content, maxLength = 120) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  const displayedAnnouncements = limit ? announcements.slice(0, limit) : announcements;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
            <Megaphone className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Announcements</h2>
        </div>
        {showFilter && (
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="input-field w-full sm:w-56"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>{dept.branch}</option>
            ))}
          </select>
        )}
      </div>

      {displayedAnnouncements.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <Megaphone className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-gray-500 text-lg">No announcements available</p>
          <p className="text-gray-400 text-sm mt-1">Check back later for updates</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {displayedAnnouncements.map((announcement, index) => (
            <motion.div
              key={announcement._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="card hover:shadow-xl transition-all duration-300 border border-gray-100"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <h3 className="font-bold text-lg text-gray-900 leading-tight">{announcement.title}</h3>
                    {announcement.mediaUrl && (
                      <div className="flex-shrink-0 sm:hidden">
                        {announcement.mediaType === 'image' && (
                          <img 
                            src={`${BACKEND_URL}${announcement.mediaUrl}`} 
                            alt="Media" 
                            className="w-20 h-20 object-cover rounded-lg cursor-pointer"
                            onClick={() => setViewModal({ type: 'image', url: `${BACKEND_URL}${announcement.mediaUrl}` })}
                          />
                        )}
                        {announcement.mediaType === 'video' && (
                          <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Video className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                        {announcement.mediaType === 'pdf' && (
                          <div className="w-20 h-20 bg-red-50 rounded-lg flex items-center justify-center">
                            <File className="w-8 h-8 text-red-400" />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <div className="flex items-center gap-1.5 text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                      <Calendar className="w-4 h-4" />
                      {formatDate(announcement.createdAt)}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                      <Clock className="w-4 h-4" />
                      {getTimeAgo(announcement.createdAt)}
                    </div>
                    {announcement.department && (
                      <div className="flex items-center gap-1.5 text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
                        <Building2 className="w-4 h-4" />
                        {announcement.department.branch}
                      </div>
                    )}
                  </div>

                  <div className="text-gray-600 leading-relaxed">
                    {expandedId === announcement._id ? (
                      <p className="whitespace-pre-wrap">{announcement.content}</p>
                    ) : (
                      <p>{truncateContent(announcement.content)}</p>
                    )}
                  </div>

                  {announcement.content.length > 120 && (
                    <button
                      onClick={() => setExpandedId(expandedId === announcement._id ? null : announcement._id)}
                      className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-semibold flex items-center gap-1 transition-colors"
                    >
                      {expandedId === announcement._id ? (
                        <>Show Less <ChevronUp className="w-4 h-4" /></>
                      ) : (
                        <>View More <ChevronDown className="w-4 h-4" /></>
                      )}
                    </button>
                  )}

                  {getMediaPreview(announcement)}

                  {announcement.linkUrl && (
                    <div className="mt-4">
                      <a 
                        href={announcement.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Open Link
                      </a>
                    </div>
                  )}
                </div>

                {announcement.mediaUrl && (
                  <div className="hidden sm:block flex-shrink-0">
                    {announcement.mediaType === 'image' && (
                      <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className="cursor-pointer"
                      >
                        <img 
                          src={`${BACKEND_URL}${announcement.mediaUrl}`} 
                          alt="Media" 
                          className="w-28 h-28 object-cover rounded-xl shadow-md"
                          onClick={() => setViewModal({ type: 'image', url: `${BACKEND_URL}${announcement.mediaUrl}` })}
                        />
                      </motion.div>
                    )}
                    {announcement.mediaType === 'video' && (
                      <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className="w-28 h-28 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center shadow-md"
                      >
                        <Video className="w-10 h-10 text-gray-400" />
                      </motion.div>
                    )}
                    {announcement.mediaType === 'pdf' && (
                      <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className="w-28 h-28 bg-gradient-to-br from-red-50 to-red-100 rounded-xl flex flex-col items-center justify-center shadow-md cursor-pointer"
                      >
                        <File className="w-10 h-10 text-red-400" />
                        <span className="text-xs text-red-600 mt-1 font-medium">PDF</span>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {limit && announcements.length > limit && (
        <div className="text-center pt-4">
          <button
            onClick={() => {}}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-md"
          >
            View All Announcements
          </button>
        </div>
      )}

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
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative max-w-5xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setViewModal(null)}
                className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
              >
                <X className="w-10 h-10" />
              </button>
              {viewModal.type === 'image' && (
                <img src={viewModal.url} alt="Preview" className="max-w-full max-h-[85vh] rounded-xl shadow-2xl" />
              )}
              {viewModal.type === 'video' && (
                <video src={viewModal.url} controls className="max-w-full max-h-[85vh] rounded-xl shadow-2xl" />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
