import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { BookOpen, Users, GraduationCap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalBooks: 0, staffBooks: 0, studentBooks: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/books/stats');
      setStats(data);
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
      </div>
    </Layout>
  );
}
