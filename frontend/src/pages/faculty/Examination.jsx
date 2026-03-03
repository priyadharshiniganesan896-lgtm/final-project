import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ClipboardList, ArrowRight } from 'lucide-react';

export default function Examination() {
  const [filters, setFilters] = useState({ academicYear: '', courseType: 'UG', examType: 'Internal' });
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [marks, setMarks] = useState({});
  const [showEntry, setShowEntry] = useState(false);
  const [academicYears, setAcademicYears] = useState([]);

  useEffect(() => {
    if (filters.courseType) fetchSubjects();
    fetchAcademicYears();
  }, [filters.courseType]);

  const fetchAcademicYears = async () => {
    try {
      const { data } = await api.get('/students');
      const years = [...new Set(data.students?.map(s => s.academicYear).filter(Boolean))];
      setAcademicYears(years);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const { data } = await api.get('/subjects', { params: { courseType: filters.courseType } });
      setSubjects(data);
    } catch (error) {
      toast.error('Failed to fetch subjects');
    }
  };

  const handleProceed = async () => {
    if (!selectedSubject) {
      toast.error('Please select a subject');
      return;
    }
    try {
      const { data } = await api.get('/students', { params: { courseType: filters.courseType } });
      setStudents(data.students || []);
      
      const { data: existingMarks } = await api.get('/marks', { 
        params: { subjectId: selectedSubject, examType: filters.examType } 
      });
      
      const marksMap = {};
      existingMarks.forEach(m => {
        marksMap[m.studentId] = filters.examType === 'Internal' ? m.internalMarks : m.externalMarks;
      });
      setMarks(marksMap);
      setShowEntry(true);
    } catch (error) {
      toast.error('Failed to load students');
    }
  };

  const handleSave = async () => {
    try {
      const entries = Object.entries(marks)
        .filter(([studentId, mark]) => studentId && studentId !== 'undefined' && mark !== '')
        .map(([studentId, mark]) => ({
          studentId,
          subjectId: selectedSubject,
          examType: filters.examType,
          [filters.examType === 'Internal' ? 'internalMarks' : 'externalMarks']: mark
        }));

      if (entries.length === 0) {
        toast.error('Please enter marks for at least one student');
        return;
      }

      await api.post('/marks', { marks: entries });
      toast.success(`Successfully saved ${filters.examType} marks !!`);
      setShowEntry(false);
    } catch (error) {
      console.error('Save error:', error);
      toast.error(error.response?.data?.message || 'Failed to save marks');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <ClipboardList className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Examination</h1>
        </div>

        {!showEntry ? (
          <div className="card bg-gradient-to-br from-blue-50 to-indigo-50">
            <h2 className="text-xl font-bold mb-6 text-gray-800">Select Examination Details</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Academic Year</label>
                  <select 
                    value={filters.academicYear} 
                    onChange={(e) => setFilters({...filters, academicYear: e.target.value})} 
                    className="input-field"
                  >
                    <option value="">Select Academic Year</option>
                    {academicYears.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Course Type</label>
                  <select 
                    value={filters.courseType} 
                    onChange={(e) => setFilters({...filters, courseType: e.target.value})} 
                    className="input-field"
                  >
                    <option value="UG">UG (Under Graduate)</option>
                    <option value="PG">PG (Post Graduate)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Exam Type</label>
                  <select 
                    value={filters.examType} 
                    onChange={(e) => setFilters({...filters, examType: e.target.value})} 
                    className="input-field"
                  >
                    <option value="Internal">Internal Exam</option>
                    <option value="External">External Exam</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Select Subject</label>
                <select 
                  value={selectedSubject} 
                  onChange={(e) => setSelectedSubject(e.target.value)} 
                  className="input-field"
                >
                  <option value="">Choose a subject</option>
                  {subjects.map(s => (
                    <option key={s._id} value={s._id}>{s.subjectCode} - {s.subjectName}</option>
                  ))}
                </select>
              </div>

              <button onClick={handleProceed} className="btn-primary w-full flex items-center justify-center gap-2">
                Proceed <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{filters.examType} Marks Entry</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {subjects.find(s => s._id === selectedSubject)?.subjectName} - {students.length} students
                </p>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">S.No</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Register No</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Subject Code</th>
                    {filters.examType === 'External' && <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Internal</th>}
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">{filters.examType} Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {students.map((student, index) => (
                    <tr key={student._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-800">{index + 1}</td>
                      <td className="px-6 py-4 font-semibold text-blue-600">{student.registerNo}</td>
                      <td className="px-6 py-4 text-gray-800">{student.name}</td>
                      <td className="px-6 py-4 text-gray-600">{subjects.find(s => s._id === selectedSubject)?.subjectCode}</td>
                      {filters.examType === 'External' && <td className="px-6 py-4 text-gray-500">-</td>}
                      <td className="px-6 py-4">
                        <input 
                          type="number" 
                          min="0" 
                          max="100" 
                          value={marks[student._id] || ''} 
                          onChange={(e) => setMarks({...marks, [student._id]: e.target.value})} 
                          className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="0-100"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="flex justify-end gap-4 mt-6 pt-4 border-t">
              <button onClick={() => setShowEntry(false)} className="btn-secondary px-6">Back</button>
              <button onClick={handleSave} className="btn-primary px-6">Save Marks</button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
