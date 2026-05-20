import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FileText, Calendar, User, Eye, Download } from 'lucide-react';

export default function Timetable() {
  const { user } = useAuth();
  const [timetables, setTimetables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && (user._id || user.department || user.facultyDepartment)) {
      fetchDepartmentTimetables();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchDepartmentTimetables = async () => {
    if (!user) return;
    try {
      setLoading(true);
      
      // Faculty should only see their own timetable
      const { data } = await api.get('/timetable/staff');
      setTimetables(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Timetable not available');
      setTimetables([]);
    } finally {
      setLoading(false);
    }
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
        <h1 className="text-3xl font-bold text-gray-800">My Timetable</h1>

        {timetables.length === 0 ? (
          <div className="card">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="p-4 bg-gray-100 rounded-full mb-4">
                <Calendar className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No Timetable Available</h3>
              <p className="text-gray-500 max-w-md">
                No timetable has been assigned to you yet. Please contact your HOD or admin.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {timetables.map((timetable) => (
              <div key={timetable._id} className="card">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-xl">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">
                        {timetable.staff_id?.name || 'Unknown Staff'}
                      </h2>
                      <p className="text-gray-500">
                        {timetable.staff_id?.designation || 'N/A'} - {timetable.staff_id?.department?.name || timetable.staff_id?.facultyDepartment || 'N/A'}
                      </p>
                      {timetable.created_by && (
                        <p className="text-sm text-gray-400">
                          Uploaded by: {timetable.created_by.name || 'HOD'}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`/${timetable.timetable_file}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Eye className="w-5 h-5" />
                      View
                    </a>
                    <a
                      href={`/${timetable.timetable_file}`}
                      download
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <Download className="w-5 h-5" />
                      Download
                    </a>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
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
                        className="max-w-full h-auto max-h-[500px] rounded-lg shadow-lg"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                      <div className="hidden text-center p-8">
                        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">Click "View" to see the timetable</p>
                      </div>
                    </a>
                  </div>
                </div>

                <div className="mt-4 text-center text-sm text-gray-500">
                  <p>Last updated: {new Date(timetable.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
