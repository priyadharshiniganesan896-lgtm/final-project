import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, FileText, Download, Eye, Image as ImageIcon, File, Video, ExternalLink } from 'lucide-react';
import api from '../../services/api';

const BACKEND_URL = 'http://localhost:5000';

export default function NotificationDetails() {
  const { id } = useParams();
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNotification = async () => {
      try {
        // Try announcements first, then instructions if not found
        let res;
        try {
          res = await api.get(`/website/announcements/${id}`);
        } catch (announceErr) {
          // If announcement not found, try instructions
          try {
            res = await api.get(`/website/instructions/${id}`);
          } catch (instructionErr) {
            throw new Error('Notification not found');
          }
        }
        setNotification(res.data);
      } catch (err) {
        console.error('Error fetching notification:', err);
        setError('Failed to load notification details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchNotification();
    }
  }, [id]);

  const getMediaType = () => {
    if (!notification.mediaUrl) return null;
    if (notification.mediaType) return notification.mediaType;
    
    const ext = notification.mediaUrl.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return 'image';
    if (ext === 'pdf') return 'pdf';
    if (['mp4', 'webm', 'ogg'].includes(ext)) return 'video';
    if (['doc', 'docx'].includes(ext)) return 'document';
    return 'document';
  };

  const getFileIcon = (mediaType) => {
    switch (mediaType) {
      case 'pdf':
        return <File className="w-5 h-5 text-red-500" />;
      case 'image':
        return <ImageIcon className="w-5 h-5 text-green-500" />;
      case 'video':
        return <Video className="w-5 h-5 text-blue-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const renderMedia = () => {
    if (!notification.mediaUrl) return null;

    const mediaUrl = notification.mediaUrl.startsWith('http') 
      ? notification.mediaUrl 
      : `${BACKEND_URL}${notification.mediaUrl}`;

    const mediaType = getMediaType();

    if (mediaType === 'image') {
      return (
        <div className="mt-6">
          <img 
            src={mediaUrl} 
            alt={notification.title} 
            className="max-w-full h-auto rounded-lg shadow-lg"
          />
        </div>
      );
    }

    if (mediaType === 'pdf' || mediaType === 'document') {
      return (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            {getFileIcon(mediaType)}
            <div className="flex-1">
              <p className="font-medium text-gray-800">Attachment</p>
              <p className="text-sm text-gray-500 capitalize">{mediaType} file</p>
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

    if (mediaType === 'video') {
      return (
        <div className="mt-6">
          <video 
            controls 
            className="w-full max-w-2xl rounded-lg shadow-lg"
            src={mediaUrl}
          >
            Your browser does not support the video tag.
          </video>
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

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!notification) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg mb-4">Notification not found</p>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 mb-6 transition"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </Link>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                {notification.title}
              </h1>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-2 text-gray-500 mb-6 pb-4 border-b border-gray-100">
                <Calendar className="w-5 h-5" />
                <span className="font-medium">
                  Date: {notification.date ? new Date(notification.date).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  }) : 'N/A'}
                </span>
              </div>

              <div className="prose max-w-none">
                {notification.description ? (
                  <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {notification.description}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No description available</p>
                )}
              </div>

              {renderMedia()}

              {notification.linkUrl && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <ExternalLink className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">External Link</p>
                      <p className="text-sm text-gray-500">Click to open in a new tab</p>
                    </div>
                    <a 
                      href={notification.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Link
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-lg hover:shadow-xl"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
