import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Calendar, FileText, Image as ImageIcon, Users, Target, Lightbulb, BookOpen } from 'lucide-react';
import api from '../../services/api';

export default function ActivityPage() {
  const { activityName } = useParams();
  const [activityData, setActivityData] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    fetchActivityData();
    fetchGallery();
  }, [activityName]);

  const fetchActivityData = async () => {
    try {
      const res = await api.get(`/website/activity/${activityName}`);
      setActivityData(res.data);
    } catch (error) {
      console.error('Error fetching activity data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await api.get(`/website/activity-gallery?activity_name=${activityName}`);
      setGallery(res.data);
    } catch (error) {
      console.error('Error fetching gallery:', error);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    return `http://localhost:5000${imagePath}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const displayName = activityName?.toUpperCase();

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Section */}
      <div className="bg-indigo-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-gray-300 mb-4">
            <Link to="/" className="hover:text-white">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{displayName}</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">{displayName}</h1>
          <p className="text-lg text-gray-200">Activities and Programs</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('about')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'about'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            About Us
          </button>
          <button
            onClick={() => setActiveTab('activities')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'activities'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Activities
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'gallery'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Gallery
          </button>
        </div>

        {/* About Section */}
        {activeTab === 'about' && (
          <div className="space-y-6">
            {activityData?.about?.description || activityData?.about?.title ? (
              <>
                {activityData?.about?.title && (
                  <div className="bg-white rounded-2xl shadow-lg p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800">About {displayName}</h2>
                    </div>
                    {activityData.about.title && (
                      <h3 className="text-xl font-semibold text-gray-800 mb-4">{activityData.about.title}</h3>
                    )}
                    {activityData.about.description && (
                      <p className="text-gray-600 leading-relaxed text-lg">{activityData.about.description}</p>
                    )}
                  </div>
                )}

                {activityData?.about?.purpose && (
                  <div className="bg-white rounded-2xl shadow-lg p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-green-600 flex items-center justify-center">
                        <Target className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800">Purpose</h2>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{activityData.about.purpose}</p>
                  </div>
                )}

                {activityData?.about?.objectives && (
                  <div className="bg-white rounded-2xl shadow-lg p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-amber-600 flex items-center justify-center">
                        <Lightbulb className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800">Objectives</h2>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{activityData.about.objectives}</p>
                  </div>
                )}

                {activityData?.about?.unitDescription && (
                  <div className="bg-white rounded-2xl shadow-lg p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800">Unit Description</h2>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{activityData.about.unitDescription}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center py-16">
                <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-600">About information coming soon</h3>
                <p className="text-gray-500 mt-2">Check back later for more details about {displayName}.</p>
              </div>
            )}
          </div>
        )}

        {/* Activities Section */}
        {activeTab === 'activities' && (
          <div className="space-y-6">
            {activityData?.activities && activityData.activities.length > 0 ? (
              activityData.activities.map((activity, index) => (
                <div key={activity._id || index} className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex flex-col md:flex-row gap-6">
                    {activity.file_url && (
                      <div className="w-full md:w-1/3">
                        {activity.file_url.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                          <img 
                            src={getImageUrl(activity.file_url)} 
                            alt={activity.title}
                            className="w-full h-48 object-cover rounded-xl"
                          />
                        ) : (
                          <div className="w-full h-48 bg-gray-100 rounded-xl flex items-center justify-center">
                            <FileText className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                      </div>
                    )}
                    <div className={activity.file_url ? 'w-full md:w-2/3' : 'w-full'}>
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{activity.title}</h3>
                      {activity.eventDate && (
                        <div className="flex items-center gap-2 text-gray-500 mb-3">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(activity.eventDate)}</span>
                        </div>
                      )}
                      {activity.content && (
                        <p className="text-gray-600 leading-relaxed">{activity.content}</p>
                      )}
                      {activity.file_url && (
                        <a 
                          href={getImageUrl(activity.file_url)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 mt-4 text-indigo-600 hover:text-indigo-800"
                        >
                          <FileText className="w-4 h-4" />
                          View Document
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center py-16">
                <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-600">No activities yet</h3>
                <p className="text-gray-500 mt-2">Check back later for upcoming activities.</p>
              </div>
            )}
          </div>
        )}

        {/* Gallery Section */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            {gallery.length > 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-pink-600 flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Photo Gallery</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {gallery.map((item, index) => (
                    <div 
                      key={item._id || index} 
                      className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:shadow-lg transition-all"
                    >
                      <img 
                        src={getImageUrl(item.image_url)} 
                        alt={item.title || 'Gallery Image'} 
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center py-16">
                <ImageIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-600">No gallery images</h3>
                <p className="text-gray-500 mt-2">Photo gallery will be available soon.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
