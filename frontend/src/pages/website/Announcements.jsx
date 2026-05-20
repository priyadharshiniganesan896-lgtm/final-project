import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Clock, File, Download, Eye, Image as ImageIcon, ExternalLink } from 'lucide-react';
import api from '../../services/api';

const BACKEND_URL = 'http://localhost:5000';

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await api.get('/website/announcements');
      setAnnouncements(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getMediaType = (announcement) => {
    if (!announcement.mediaUrl) return null;
    if (announcement.mediaType) return announcement.mediaType;
    
    const ext = announcement.mediaUrl.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return 'image';
    if (ext === 'pdf') return 'pdf';
    if (['mp4', 'webm', 'ogg'].includes(ext)) return 'video';
    if (['doc', 'docx'].includes(ext)) return 'document';
    return 'document';
  };

  const getMediaUrl = (mediaUrl) => {
    if (!mediaUrl) return '';
    if (mediaUrl.startsWith('http')) return mediaUrl;
    return `${BACKEND_URL}${mediaUrl}`;
  };

  const renderMedia = (announcement) => {
    const mediaType = getMediaType(announcement);
    if (!mediaType || !announcement.mediaUrl) return null;

    const mediaUrl = getMediaUrl(announcement.mediaUrl);

    if (mediaType === 'image') {
      return (
        <div className="mt-4">
          <img 
            src={mediaUrl} 
            alt={announcement.title} 
            className="max-w-full h-auto rounded-lg shadow-md max-h-64 object-contain"
          />
        </div>
      );
    }

    if (mediaType === 'pdf' || mediaType === 'document') {
      return (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <File className="w-6 h-6 text-red-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-800 capitalize">{mediaType} Attachment</p>
              <p className="text-sm text-gray-500">Click to view or download</p>
            </div>
            <a 
              href={mediaUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              <Eye className="w-4 h-4" />
              View
            </a>
            <a 
              href={mediaUrl} 
              download 
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
            >
              <Download className="w-4 h-4" />
              Download
            </a>
          </div>
        </div>
      );
    }

    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative py-32 bg-blue-600">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')]"></div>
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
            <Bell className="w-4 h-4" /> Stay Updated
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Announcements</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Latest news and updates from our college
          </p>
        </div>
      </section>

      {/* Announcements List */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          {announcements.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-6">
                <Bell className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-medium text-gray-600">No announcements available</h3>
              <p className="text-gray-500 mt-2">Check back later for updates.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {announcements.map((announcement) => (
                <div
                  key={announcement._id}
                  className="bg-white rounded-2xl shadow-lg p-6 lg:p-8 hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 bg-blue-500 rounded-xl flex items-center justify-center">
                        <Bell className="w-7 h-7 text-white" />
                      </div>
                    </div>
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
                        <Clock className="w-4 h-4" />
                        {new Date(announcement.date).toLocaleDateString('en-US', { 
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-3">{announcement.title}</h3>
                      {announcement.description && (
                        <p className="text-gray-600 whitespace-pre-line">{announcement.description}</p>
                      )}
                      {renderMedia(announcement)}
                      {announcement.linkUrl && (
                        <div className="mt-4 flex gap-3">
                          {announcement.mediaUrl && (
                            <Link 
                              to={`/notification/${announcement._id}`}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                            >
                              <Eye className="w-4 h-4" />
                              View File
                            </Link>
                          )}
                          <a 
                            href={announcement.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Open Link
                          </a>
                        </div>
                      )}
                      {announcement.mediaUrl && !announcement.linkUrl && (
                        <Link 
                          to={`/notification/${announcement._id}`}
                          className="inline-block mt-3 text-indigo-600 hover:text-indigo-800 font-medium"
                        >
                          View Details →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
