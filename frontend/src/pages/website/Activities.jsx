import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Calendar, Users } from 'lucide-react';

export default function ActivitiesPage() {
  const [activityGroups, setActivityGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const res = await api.get('/activity-groups');
      setActivityGroups(res.data);
    } catch (error) {
      console.error(error);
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

  return (
    <div className="min-h-screen pt-20">
      <div className="bg-indigo-900 text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">College Activities & Clubs</h1>
          <p className="text-lg text-gray-200">Discover our vibrant campus life</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {activityGroups.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-600">No Activities Found</h2>
            <p className="text-gray-500 mt-2">Check back later for upcoming activities.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {activityGroups.map((group) => (
              <div key={group._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow border">
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4 text-indigo-600">
                     <Users className="w-8 h-8" />
                     <h3 className="text-2xl font-bold text-gray-800">{group.name}</h3>
                  </div>
                  <p className="text-gray-600 line-clamp-3 mb-6">{group.description}</p>
                  
                  <Link 
                    to={`/activities/${group._id}`} 
                    className="inline-flex items-center text-indigo-600 font-semibold hover:text-indigo-800 transition-colors"
                  >
                    View Group Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
