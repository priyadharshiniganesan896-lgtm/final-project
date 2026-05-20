import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { BookOpen, Users, GraduationCap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalBooks: 0, staffBooks: 0, studentBooks: 0 });
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchProfile();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/books/stats');
      setStats(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setProfile(data);
    } catch (error) {
      console.error(error);
    }
  };

  const cards = [
    { title: 'Total Books', value: stats.totalBooks, icon: BookOpen, color: 'blue' },
    { title: 'Books Taken by Staff', value: stats.staffBooks, icon: Users, color: 'green' },
    { title: 'Books Taken by Students', value: stats.studentBooks, icon: GraduationCap, color: 'purple' }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Librarian Dashboard</h1>

        <div className="grid grid-cols-3 gap-6">
          {cards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`card bg-gradient-to-br from-${card.color}-500 to-${card.color}-600 text-white`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">{card.title}</p>
                  <p className="text-4xl font-bold mt-2">{card.value}</p>
                </div>
                <card.icon className="w-16 h-16 text-white/50" />
              </div>
            </motion.div>
          ))}
        </div>

        {profile && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Librarian Profile</h2>
              <button onClick={() => navigate('/librarian/profile')} className="btn-secondary">
                Edit Profile
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <p><span className="font-semibold">Name:</span> {profile.name || '-'}</p>
              <p><span className="font-semibold">User ID:</span> {profile.userId || '-'}</p>
              <p><span className="font-semibold">Designation:</span> {profile.designation || 'Librarian'}</p>
              <p><span className="font-semibold">Email:</span> {profile.email || '-'}</p>
              <p><span className="font-semibold">Phone:</span> {profile.phone || '-'}</p>
              <p><span className="font-semibold">Date of Birth:</span> {profile.dob ? new Date(profile.dob).toLocaleDateString('en-GB') : '-'}</p>
              <p className="md:col-span-2"><span className="font-semibold">Address:</span> {profile.residentialAddress || profile.address || '-'}</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
