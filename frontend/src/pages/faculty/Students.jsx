import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Users, Search, Filter } from 'lucide-react';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [filters, setFilters] = useState({ courseType: '', year: '', search: '' });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [students, filters]);

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/students');
      setStudents(data.students || []);
    } catch (error) {
      toast.error('Failed to fetch students');
    }
  };

  const applyFilters = () => {
    let filtered = [...students];

    if (filters.courseType) {
      filtered = filtered.filter(s => s.courseType === filters.courseType);
    }

    if (filters.year) {
      filtered = filtered.filter(s => s.yearOfStudy === parseInt(filters.year));
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(s => 
        s.registerNo?.toLowerCase().includes(search) ||
        s.name?.toLowerCase().includes(search) ||
        s.studentMobile?.includes(search)
      );
    }

    setFilteredStudents(filtered);
  };

  const clearFilters = () => {
    setFilters({ courseType: '', year: '', search: '' });
  };

  const getStats = () => {
    const ug = students.filter(s => s.courseType === 'UG').length;
    const pg = students.filter(s => s.courseType === 'PG').length;
    return { total: students.length, ug, pg };
  };

  const stats = getStats();

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Department Students</h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="text-sm opacity-90">Total Students</div>
            <div className="text-3xl font-bold mt-1">{stats.total}</div>
          </div>
          <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="text-sm opacity-90">UG Students</div>
            <div className="text-3xl font-bold mt-1">{stats.ug}</div>
          </div>
          <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="text-sm opacity-90">PG Students</div>
            <div className="text-3xl font-bold mt-1">{stats.pg}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, register no, phone..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="input-field pl-10"
              />
            </div>
            <select
              value={filters.courseType}
              onChange={(e) => setFilters({ ...filters, courseType: e.target.value })}
              className="input-field"
            >
              <option value="">All Course Types</option>
              <option value="UG">UG</option>
              <option value="PG">PG</option>
            </select>
            <select
              value={filters.year}
              onChange={(e) => setFilters({ ...filters, year: e.target.value })}
              className="input-field"
            >
              <option value="">All Years</option>
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
            </select>
            <button onClick={clearFilters} className="btn-secondary">
              Clear Filters
            </button>
          </div>
        </div>

        {/* Students Table */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              Students List 
              <span className="text-sm font-normal text-gray-600 ml-2">
                ({filteredStudents.length} {filteredStudents.length === 1 ? 'student' : 'students'})
              </span>
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">S.No</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Register No</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Name</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Course Type</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Year</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Academic Year</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Phone</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <div className="text-lg font-semibold">No students found</div>
                      <div className="text-sm">Try adjusting your filters</div>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student, index) => (
                    <tr key={student._id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-3 text-gray-700">{index + 1}</td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-blue-600">{student.registerNo}</span>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">{student.name}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          student.courseType === 'UG' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-purple-100 text-purple-700'
                        }`}>
                          {student.courseType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">Year {student.yearOfStudy}</td>
                      <td className="px-4 py-3 text-gray-700">{student.academicYear}</td>
                      <td className="px-4 py-3 text-gray-700">{student.studentMobile}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{student.email}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
