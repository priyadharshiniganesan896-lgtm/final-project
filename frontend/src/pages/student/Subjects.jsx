import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const { data } = await api.get('/subjects/student');
      setSubjects(data);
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
                <th className="px-6 py-3 text-left">Staff / Faculty</th>
              </tr>
            </thead>
            <tbody>
              {subjects.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    No subjects found
                  </td>
                </tr>
              ) : (
                subjects.map((subject, index) => (
                  <tr key={subject._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">{index + 1}</td>
                    <td className="px-6 py-4">{subject.subjectCode}</td>
                    <td className="px-6 py-4">{subject.subjectName}</td>
                    <td className="px-6 py-4">
                      {subject.assignedStaff?.length
                        ? subject.assignedStaff
                            .map((member) => `${member.name} (${member.role === 'hod' ? 'HOD' : 'Faculty'})`)
                            .join(', ')
                        : '-'}
                    </td>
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
