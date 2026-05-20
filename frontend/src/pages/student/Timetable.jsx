import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { FileText, Calendar, Users, Eye } from 'lucide-react';

const yearMap = {
  1: '1st Year',
  2: '2nd Year',
  3: '3rd Year'
};

export default function Timetable() {
  const [profile, setProfile] = useState(null);
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setProfile(data);
      await fetchTimetable(data.studentData?.yearOfStudy, data.studentData?.courseType);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimetable = async (yearOfStudy, courseType = 'UG') => {
    try {
      const studentYear = yearOfStudy || 1;
      const yearLabel = yearMap[studentYear] || '1st Year';
      
      const { data } = await api.get('/timetable/class/lookup', {
        params: { courseType, year: yearLabel }
      });
      setTimetable(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Timetable not available for your year');
    }
  };

  const getYearLabel = () => {
    const studentYear = profile?.studentData?.yearOfStudy || 1;
    return yearMap[studentYear] || '1st Year';
  };

  const getCourseType = () => {
    return profile?.studentData?.courseType || 'UG';
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Class Timetable</h1>

        {error ? (
          <div className="card">
            <div className="flex items-center gap-3 text-gray-500">
              <Calendar className="w-8 h-8" />
              <div>
                <p className="text-lg font-medium">No Timetable Available</p>
                <p className="text-sm">The timetable for {getCourseType()} - {getYearLabel()} has not been uploaded yet.</p>
              </div>
            </div>
          </div>
        ) : timetable ? (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-xl">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{getCourseType()} - {getYearLabel()} Class Timetable</h2>
                  <p className="text-gray-500">Your class schedule</p>
                </div>
              </div>
              <a
                href={`/${timetable.timetable_file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Eye className="w-5 h-5" />
                View Timetable
              </a>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center justify-center">
                <a
                  href={`/${timetable.timetable_file}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={`/${timetable.timetable_file}`}
                    alt="Timetable"
                    className="max-w-full h-auto max-h-[600px] rounded-lg shadow-lg"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                  <div className="hidden text-center p-8">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Click "View Timetable" to see your class schedule</p>
                  </div>
                </a>
              </div>
            </div>

            <div className="mt-4 text-center text-sm text-gray-500">
              <p>Last updated: {new Date(timetable.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        ) : null}
      </div>
    </Layout>
  );
}