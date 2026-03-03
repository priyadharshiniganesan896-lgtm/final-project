import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { Printer } from 'lucide-react';

export default function Dashboard() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setProfile(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handlePrint = () => window.print();

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Student Dashboard</h1>

        {profile && (
          <div className="card bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-gray-800">Profile Information</h2>
              <button onClick={handlePrint} className="btn-secondary flex items-center gap-2 no-print">
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0">
                {profile.user?.photo ? (
                  <img src={`http://localhost:5000/${profile.user.photo}`} alt={profile.user.name} className="w-32 h-32 rounded-lg object-cover border-4 border-white shadow-lg" />
                ) : (
                  <div className="w-32 h-32 rounded-lg bg-gray-300 flex items-center justify-center text-4xl font-bold text-white">
                    {profile.user?.name?.charAt(0)}
                  </div>
                )}
              </div>
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Name</p>
                  <p className="font-semibold text-gray-800">{profile.user?.name}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Register No</p>
                  <p className="font-semibold text-gray-800">{profile.user?.userId}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Email</p>
                  <p className="font-semibold text-gray-800 text-sm">{profile.user?.email}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Phone</p>
                  <p className="font-semibold text-gray-800">{profile.studentData?.studentMobile || 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Department</p>
                  <p className="font-semibold text-gray-800">{profile.studentData?.department?.branch || 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Course Type</p>
                  <p className="font-semibold text-gray-800">{profile.studentData?.courseType || 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Year of Study</p>
                  <p className="font-semibold text-gray-800">{profile.studentData?.yearOfStudy || 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Academic Year</p>
                  <p className="font-semibold text-gray-800">{profile.studentData?.academicYear || 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Date of Birth</p>
                  <p className="font-semibold text-gray-800">{profile.studentData?.dob ? new Date(profile.studentData.dob).toLocaleDateString('en-IN') : 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Blood Group</p>
                  <p className="font-semibold text-gray-800">{profile.studentData?.bloodGroup || 'N/A'}</p>
                </div>
                {profile.studentData?.communicationAddress?.address && (
                  <div className="bg-white p-3 rounded-lg shadow-sm md:col-span-2">
                    <p className="text-xs text-gray-500 uppercase">Address</p>
                    <p className="font-semibold text-gray-800">{profile.studentData.communicationAddress.address}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
