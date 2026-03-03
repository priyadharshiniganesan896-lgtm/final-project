import { useState, useEffect, useContext } from 'react';
import Layout from '../../components/Layout';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function Subjects() {
  const { user } = useContext(AuthContext);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const studentData = user?.studentData;
      
      if (!studentData) {
        toast.error('Student data not found');
        return;
      }

      const { data } = await api.get('/subjects', { 
        params: { 
          courseType: studentData.courseType || 'UG'
        } 
      });
      setSubjects(data);
      if (data.length === 0) {
        toast.error('No subjects found');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch subjects');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">My Subjects</h1>

        <div className="card">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">S.No</th>
                <th className="px-6 py-3 text-left">Subject Code</th>
                <th className="px-6 py-3 text-left">Subject Name</th>
              </tr>
            </thead>
            <tbody>
              {subjects.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
                    No subjects found
                  </td>
                </tr>
              ) : (
                subjects.map((subject, index) => (
                  <tr key={subject._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">{index + 1}</td>
                    <td className="px-6 py-4">{subject.subjectCode}</td>
                    <td className="px-6 py-4">{subject.subjectName}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
