import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FileText, Award, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Report() {
  const { user } = useAuth();
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [groupedMarks, setGroupedMarks] = useState({});

  useEffect(() => {
    fetchMarks();
  }, []);

  const fetchMarks = async () => {
    try {
      const { data } = await api.get(`/marks/student/${user.userId}`);
      setMarks(data);
      
      // Group marks by exam name
      const grouped = data.reduce((acc, mark) => {
        const examName = mark.examName || 'Other';
        if (!acc[examName]) {
          acc[examName] = [];
        }
        acc[examName].push(mark);
        return acc;
      }, {});
      
      setGroupedMarks(grouped);
    } catch (error) {
      console.error('Failed to fetch marks:', error);
      toast.error('Failed to fetch marks');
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
        <div className="flex items-center gap-3">
          <FileText className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">My Marks Report</h1>
        </div>

        {marks.length === 0 ? (
          <div className="card bg-yellow-50 border border-yellow-200">
            <div className="flex items-center gap-3 text-yellow-800">
              <AlertCircle className="w-6 h-6" />
              <p className="text-lg">No marks available yet. Please check back later.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedMarks).map(([examName, examMarks]) => (
              <div key={examName} className="card">
                <div className="flex items-center gap-3 mb-4 pb-3 border-b">
                  <Award className="w-6 h-6 text-blue-600" />
                  <h2 className="text-2xl font-bold text-gray-800">{examName}</h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-bold">S.No</th>
                        <th className="px-4 py-3 text-left text-sm font-bold">Subject Code</th>
                        <th className="px-4 py-3 text-left text-sm font-bold">Subject Name</th>
                        <th className="px-4 py-3 text-center text-sm font-bold">Internal (50)</th>
                        <th className="px-4 py-3 text-center text-sm font-bold">External (100)</th>
                        <th className="px-4 py-3 text-center text-sm font-bold">Total (150)</th>
                        <th className="px-4 py-3 text-center text-sm font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {examMarks.map((mark, index) => (
                        <tr key={mark._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-gray-800 font-medium">{index + 1}</td>
                          <td className="px-4 py-3 font-semibold text-blue-600">
                            {mark.subject?.subjectCode || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-gray-800">
                            {mark.subject?.subjectName || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block px-3 py-1 rounded-lg font-semibold ${
                              mark.status === 'absent' 
                                ? 'bg-red-100 text-red-700' 
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {mark.status === 'absent' ? 'A' : mark.internalMarks ?? '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block px-3 py-1 rounded-lg font-semibold ${
                              mark.status === 'absent' 
                                ? 'bg-red-100 text-red-700' 
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {mark.status === 'absent' ? 'A' : mark.externalMarks ?? '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block px-3 py-1 rounded-lg font-semibold ${
                              mark.status === 'absent' 
                                ? 'bg-red-100 text-red-700' 
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {mark.status === 'absent' ? 'A' : mark.totalMarks ?? '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                              mark.status === 'absent' 
                                ? 'bg-red-100 text-red-700' 
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {mark.status === 'absent' ? 'Absent' : 'Present'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Total Subjects</p>
                      <p className="text-2xl font-bold text-blue-600">{examMarks.length}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Present</p>
                      <p className="text-2xl font-bold text-green-600">
                        {examMarks.filter(m => m.status !== 'absent').length}
                      </p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Absent</p>
                      <p className="text-2xl font-bold text-red-600">
                        {examMarks.filter(m => m.status === 'absent').length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
