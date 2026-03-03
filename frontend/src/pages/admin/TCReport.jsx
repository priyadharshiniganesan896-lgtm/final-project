import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function TCReport() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ academicYear: '', courseType: '', course: '', branch: '' });
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    academicYears: [],
    courses: [],
    branches: []
  });

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  const fetchFilterOptions = async () => {
    try {
      const { data } = await api.get('/students');
      const allStudents = data.students || [];
      
      setFilterOptions({
        academicYears: [...new Set(allStudents.map(s => s.academicYear).filter(Boolean))],
        courses: [...new Set(allStudents.map(s => s.course).filter(Boolean))],
        branches: [...new Set(allStudents.map(s => s.branch).filter(Boolean))]
      });
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/students', { params: filters });
      setStudents(data.students || []);
    } catch (error) {
      toast.error('Failed to fetch students');
    }
  };

  const handleProceed = () => {
    if (selected.length === 0) {
      toast.error('Please select at least one student');
      return;
    }
    navigate('/admin/tc/form', { state: { students: selected } });
  };

  const toggleSelect = (student) => {
    if (selected.find(s => s._id === student._id)) {
      setSelected(selected.filter(s => s._id !== student._id));
    } else {
      setSelected([...selected, student]);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">TC Report - Select Students</h1>
          <button onClick={() => navigate('/admin/tc/issued')} className="btn-primary">
            Generated TCs
          </button>
        </div>

        <div className="card space-y-4">
          <div className="grid grid-cols-4 gap-4">
            <select value={filters.academicYear} onChange={(e) => setFilters({...filters, academicYear: e.target.value})} className="input-field">
              <option value="">All Academic Years</option>
              {filterOptions.academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
            <select value={filters.courseType} onChange={(e) => setFilters({...filters, courseType: e.target.value})} className="input-field">
              <option value="">All Course Types</option>
              <option value="UG">UG</option>
              <option value="PG">PG</option>
            </select>
            <select value={filters.course} onChange={(e) => setFilters({...filters, course: e.target.value})} className="input-field">
              <option value="">All Courses</option>
              {filterOptions.courses.map(course => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
            <select value={filters.branch} onChange={(e) => setFilters({...filters, branch: e.target.value})} className="input-field">
              <option value="">All Branches</option>
              {filterOptions.branches.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
          </div>
          <button onClick={fetchStudents} className="btn-primary">Search</button>
        </div>

        {students.length > 0 ? (
          <div className="card">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input type="checkbox" onChange={(e) => setSelected(e.target.checked ? students : [])} />
                  </th>
                  <th className="px-6 py-3 text-left">Register No</th>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">Course Type</th>
                  <th className="px-6 py-3 text-left">Course</th>
                  <th className="px-6 py-3 text-left">Branch</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input type="checkbox" checked={!!selected.find(s => s._id === student._id)} onChange={() => toggleSelect(student)} />
                    </td>
                    <td className="px-6 py-4">{student.registerNo}</td>
                    <td className="px-6 py-4">{student.name}</td>
                    <td className="px-6 py-4">{student.courseType}</td>
                    <td className="px-6 py-4">{student.course}</td>
                    <td className="px-6 py-4">{student.branch}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end mt-4">
              <button onClick={handleProceed} className="btn-primary">
                Proceed ({selected.length} selected)
              </button>
            </div>
          </div>
        ) : (
          <div className="card text-center py-8 text-gray-500">
            Click "Search" to find students
          </div>
        )}
      </div>
    </Layout>
  );
}
