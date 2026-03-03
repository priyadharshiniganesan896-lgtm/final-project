import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { BookOpen, Users } from 'lucide-react';

export default function MarksEntry() {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Marks Entry</h1>

        <div className="grid grid-cols-2 gap-6">
          <div 
            onClick={() => navigate('/faculty/marks/subject-wise')}
            className="card cursor-pointer hover:shadow-xl transition-all bg-gradient-to-br from-blue-50 to-blue-100 hover:scale-105"
          >
            <div className="flex items-center gap-4">
              <div className="p-4 bg-blue-500 rounded-lg">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Subject Wise</h2>
                <p className="text-sm text-gray-600 mt-1">Enter marks by subject</p>
              </div>
            </div>
          </div>

          <div 
            onClick={() => navigate('/faculty/marks/class-wise')}
            className="card cursor-pointer hover:shadow-xl transition-all bg-gradient-to-br from-purple-50 to-purple-100 hover:scale-105"
          >
            <div className="flex items-center gap-4">
              <div className="p-4 bg-purple-500 rounded-lg">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Class Wise</h2>
                <p className="text-sm text-gray-600 mt-1">Enter marks by class</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
