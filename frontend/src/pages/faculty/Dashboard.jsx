import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { Edit, Printer } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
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
        <h1 className="text-3xl font-bold">Faculty Dashboard</h1>

        {profile && (
          <div className="card bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-gray-800">Profile Information</h2>
              <div className="flex gap-2">
                <button onClick={handlePrint} className="btn-secondary flex items-center gap-2">
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button onClick={() => navigate('/faculty/profile')} className="btn-primary flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </button>
              </div>
            </div>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0">
                {profile.photo ? (
                  <img src={`http://localhost:5000/${profile.photo}`} alt={profile.name} className="w-32 h-32 rounded-lg object-cover border-4 border-white shadow-lg" />
                ) : (
                  <div className="w-32 h-32 rounded-lg bg-gray-300 flex items-center justify-center text-4xl font-bold text-white">
                    {profile.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Name</p>
                  <p className="font-semibold text-gray-800">{profile.name}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Staff ID</p>
                  <p className="font-semibold text-gray-800">{profile.userId}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Designation</p>
                  <p className="font-semibold text-gray-800">{profile.designation || 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Department</p>
                  <p className="font-semibold text-gray-800">{profile.department?.branch || 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Email</p>
                  <p className="font-semibold text-gray-800 text-sm">{profile.email}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Phone</p>
                  <p className="font-semibold text-gray-800">{profile.phone || 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Date of Birth</p>
                  <p className="font-semibold text-gray-800">{profile.dob ? new Date(profile.dob).toLocaleDateString('en-IN') : 'N/A'}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Status</p>
                  <p className="font-semibold text-green-600">{profile.isActive ? 'Active' : 'Inactive'}</p>
                </div>
                {profile.address && (
                  <div className="bg-white p-3 rounded-lg shadow-sm md:col-span-2">
                    <p className="text-xs text-gray-500 uppercase">Address</p>
                    <p className="font-semibold text-gray-800">{profile.address}</p>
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
