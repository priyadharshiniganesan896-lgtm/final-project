import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, FileText, Image as ImageIcon, ArrowLeft } from "lucide-react";
import api from "../../services/api";

export default function CollegeActivityPage() {
  const { type: id } = useParams();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/activity-groups/${id}`);
      setGroup(res.data);
    } catch (error) {
      console.error("Error fetching activity group:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-600">Activity Not Found</h2>
            <Link to="/activities" className="text-indigo-600 hover:underline mt-4 inline-block">Return to Activities</Link>
        </div>
      </div>
    );
  }

  const about = group.about || {};
  const activities = group.events || [];
  const gallery = group.gallery || [];

  const getUploadImageUrl = (value) => {
    if (!value) return null;
    if (value.startsWith('http://') || value.startsWith('https://')) return value;
    const clean = value.replace(/\\/g, '/').replace(/^\/+/, '');
    const path = clean.startsWith('uploads/') ? clean : `uploads/${clean}`;
    return `http://localhost:5000/${path}`;
  };

  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <div className="bg-indigo-900 text-white py-16">
        <div className="container mx-auto px-4">
          <Link
            to="/activities"
            className="inline-flex items-center text-gray-300 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Activities
          </Link>

          <h1 className="text-4xl font-bold mb-4">{group.name}</h1>
          <p className="text-lg text-gray-200">{group.description}</p>
        </div>
      </div>

      {/* About Section */}
      {(about.description || about.mission || about.vision || about.objective) && (
        <div className="bg-gray-50 py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto space-y-8">
              
              {about.description && (
                <div>
                   <h2 className="text-3xl font-bold text-gray-800 mb-6">About Us</h2>
                   <p className="text-gray-600 text-lg leading-relaxed">{about.description}</p>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                  {about.mission && (
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <h3 className="text-xl font-bold text-indigo-700 mb-3">Mission</h3>
                      <p className="text-gray-600">{about.mission}</p>
                    </div>
                  )}
                  {about.vision && (
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <h3 className="text-xl font-bold text-indigo-700 mb-3">Vision</h3>
                      <p className="text-gray-600">{about.vision}</p>
                    </div>
                  )}
                  {about.objective && (
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <h3 className="text-xl font-bold text-indigo-700 mb-3">Objectives</h3>
                      <p className="text-gray-600">{about.objective}</p>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Activities */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 max-w-4xl mx-auto">Latest Events</h2>
        
        {activities.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-100 max-w-4xl mx-auto">
            <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-medium text-gray-600">No events posted yet</h3>
          </div>
        ) : (
          <div className="space-y-8 max-w-4xl mx-auto">
            {activities.map((activity) => (
                <div
                  key={activity._id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6">
                     <div className="md:w-1/4 flex-shrink-0">
                         <div className="bg-indigo-50 text-indigo-700 rounded-lg p-4 text-center">
                            <span className="block text-sm font-semibold uppercase">{new Date(activity.eventDate || activity.createdAt).toLocaleDateString('en-US', { month: 'short' })}</span>
                            <span className="block text-3xl font-bold">{new Date(activity.eventDate || activity.createdAt).getDate()}</span>
                            <span className="block text-sm font-medium">{new Date(activity.eventDate || activity.createdAt).getFullYear()}</span>
                         </div>
                     </div>
                     <div className="md:w-3/4">
                        <h3 className="text-2xl font-bold text-gray-800 mb-3">{activity.title}</h3>
                        <p className="text-gray-600 whitespace-pre-wrap">{activity.description}</p>
                     </div>
                  </div>
                </div>
            ))}
          </div>
        )}
      </div>

       {/* Gallery */}
       {gallery.length > 0 && (
         <div className="bg-gray-900 text-white py-16">
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold mb-8 text-center flex items-center justify-center gap-3">
                 <ImageIcon className="w-8 h-8" />
                 Media Gallery
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
                 {gallery.map((img, idx) => (
                    <div
                      key={img._id || idx}
                      className="aspect-square rounded-xl overflow-hidden bg-gray-800 border border-gray-700 group relative"
                    >
                      <img
                        src={getUploadImageUrl(img.image)}
                        alt={img.title || `Gallery image ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {img.title && (
                         <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                            <p className="font-medium text-sm">{img.title}</p>
                         </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
         </div>
       )}

    </div>
  );
}