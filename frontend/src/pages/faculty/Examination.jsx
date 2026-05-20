import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ClipboardList, ArrowRight, Save, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Examination() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    academicYear: '',
    subjectId: '',
    examName: ''
  });
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [marks, setMarks] = useState([]);
  const [showEntry, setShowEntry] = useState(false);
  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAcademicYears();
    fetchFacultySubjects();
  }, []);

  const fetchAcademicYears = async () => {
    try {
      const { data } = await api.get('/students');
      const years = [...new Set(data.students?.map(s => s.academicYear).filter(Boolean))];
      setAcademicYears(years.sort().reverse());
      if (years.length > 0 && !filters.academicYear) {
        setFilters(prev => ({ ...prev, academicYear: years[0] }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFacultySubjects = async () => {
    try {
      console.log('=== FETCH SUBJECTS DEBUG ===');
      console.log('Current user:', user);
      console.log('User ID:', user._id);
      
      const { data } = await api.get('/subjects', {
        params: { staffId: user._id }
      });
      
      console.log('API Response - Total subjects:', data.length);
      console.log('All subjects:', data);
      
      // Check each subject
      data.forEach((subject, index) => {
        console.log(`Subject ${index + 1}:`, {
          name: subject.subjectName,
          code: subject.subjectCode,
          staffId: subject.staffId,
          staffIdType: typeof subject.staffId,
          hasStaffId: !!subject.staffId
        });
      });
      
      // Simply use the data as-is since backend already filtered by staffId
      if (data.length === 0) {
        toast.error('No subjects assigned to you. Please contact HOD/Admin.');
      }
      
      setSubjects(data);
      console.log('=== END DEBUG ===');
    } catch (error) {
      console.error('Failed to fetch subjects:', error);
      toast.error('Failed to fetch subjects');
    }
  };

  const handleProceed = async () => {
    if (!filters.subjectId) {
      toast.error('Please select a subject');
      return;
    }
    if (!filters.academicYear) {
      toast.error('Please select academic year');
      return;
    }
    if (!filters.examName) {
      toast.error('Please enter exam name');
      return;
    }

    setLoading(true);
    try {
      const subject = subjects.find(s => s._id === filters.subjectId);
      setSelectedSubject(subject);

      // Fetch students for this subject
      const { data } = await api.get('/marks/students', {
        params: {
          subjectId: filters.subjectId,
          academicYear: filters.academicYear
        }
      });

      if (!data.students || data.students.length === 0) {
        toast.error(`No students found for ${subject.course} Year ${subject.year}`);
        setLoading(false);
        return;
      }

      // Fetch existing marks
      const { data: existingMarks } = await api.get('/marks', {
        params: {
          subjectId: filters.subjectId,
          academicYear: filters.academicYear,
          examName: filters.examName
        }
      });

      // Map existing marks
      const marksMap = {};
      existingMarks.forEach(m => {
        const studentId = m.student._id || m.student;
        marksMap[studentId] = {
          internal: m.internalMarks ?? '',
          external: m.externalMarks ?? '',
          status: m.status || 'present'
        };
      });

      // Initialize marks array
      const initialMarks = data.students.map(student => ({
        studentId: student._id,
        studentName: student.name,
        registerNo: student.registerNo,
        internalMarks: marksMap[student._id]?.internal ?? '',
        externalMarks: marksMap[student._id]?.external ?? '',
        totalMarks: '',
        status: marksMap[student._id]?.status || 'present'
      }));

      // Calculate totals
      initialMarks.forEach(mark => {
        if (mark.status === 'absent') {
          mark.internalMarks = 'A';
          mark.externalMarks = 'A';
          mark.totalMarks = 'A';
        } else if (mark.internalMarks !== '' && mark.externalMarks !== '') {
          mark.totalMarks = Number(mark.internalMarks) + Number(mark.externalMarks);
        }
      });

      setMarks(initialMarks);
      setStudents(data.students);
      setShowEntry(true);
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (index, field, value) => {
    const newMarks = [...marks];
    
    if (field === 'status') {
      newMarks[index].status = value;
      if (value === 'absent') {
        newMarks[index].internalMarks = 'A';
        newMarks[index].externalMarks = 'A';
        newMarks[index].totalMarks = 'A';
      } else {
        newMarks[index].internalMarks = '';
        newMarks[index].externalMarks = '';
        newMarks[index].totalMarks = '';
      }
    } else {
      newMarks[index][field] = value;
      
      // Auto-calculate total
      if (newMarks[index].status !== 'absent') {
        const internal = Number(newMarks[index].internalMarks) || 0;
        const external = Number(newMarks[index].externalMarks) || 0;
        newMarks[index].totalMarks = internal + external;
      }
    }
    
    setMarks(newMarks);
  };

  const handleSave = async () => {
    try {
      // Validate marks
      for (const mark of marks) {
        if (mark.status !== 'absent') {
          const internal = Number(mark.internalMarks);
          const external = Number(mark.externalMarks);
          
          if (internal > 50) {
            toast.error(`Internal marks cannot exceed 50 for ${mark.studentName}`);
            return;
          }
          if (external > 100) {
            toast.error(`External marks cannot exceed 100 for ${mark.studentName}`);
            return;
          }
        }
      }

      await api.post('/marks', {
        marks: marks,
        subjectId: filters.subjectId,
        examName: filters.examName,
        academicYear: filters.academicYear
      });

      toast.success('Marks saved successfully!');
      setShowEntry(false);
      setFilters({ academicYear: filters.academicYear, subjectId: '', examName: '' });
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
          <h1 className="text-3xl font-bold">Subject-wise Mark Entry</h1>
        </div>

        {!showEntry ? (
          <div className="card bg-gradient-to-br from-blue-50 to-indigo-50">
            <h2 className="text-xl font-bold mb-6 text-gray-800">Select Examination Details</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Academic Year <span className="text-red-500">*</span>
                  </label>
                  <select 
                    value={filters.academicYear} 
                    onChange={(e) => setFilters({...filters, academicYear: e.target.value})} 
                    className="input-field"
                    required
                  >
                    <option value="">Select Academic Year</option>
                    {academicYears.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Exam Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={filters.examName}
                    onChange={(e) => setFilters({...filters, examName: e.target.value})}
                    placeholder="e.g., Mid Semester, End Semester"
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Select Subject <span className="text-red-500">*</span>
                </label>
                {subjects.length === 0 ? (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
                    No subjects assigned to you. Please contact HOD/Admin.
                  </div>
                ) : (
                  <select 
                    value={filters.subjectId} 
                    onChange={(e) => setFilters({...filters, subjectId: e.target.value})} 
                    className="input-field"
                    required
                  >
                    <option value="">Choose a subject</option>
                    {subjects.map(s => (
                      <option key={s._id} value={s._id}>
                        {s.subjectCode} - {s.subjectName} (Year {s.year}, {s.course})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <button 
                onClick={handleProceed} 
                disabled={loading || subjects.length === 0}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    Proceed <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="flex justify-between items-center mb-6 pb-4 border-b">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Mark Entry</h2>
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-semibold">{selectedSubject?.subjectCode}</span> - {selectedSubject?.subjectName}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Year {selectedSubject?.year} | {filters.examName} | {students.length} students
                </p>
              </div>
              <button 
                onClick={() => setShowEntry(false)} 
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Close"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-bold">S.No</th>
                    <th className="px-4 py-3 text-left text-sm font-bold">Register No</th>
                    <th className="px-4 py-3 text-left text-sm font-bold">Student Name</th>
                    <th className="px-4 py-3 text-center text-sm font-bold">Internal (50)</th>
                    <th className="px-4 py-3 text-center text-sm font-bold">External (100)</th>
                    <th className="px-4 py-3 text-center text-sm font-bold">Total (150)</th>
                    <th className="px-4 py-3 text-center text-sm font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {marks.map((mark, index) => (
                    <tr key={mark.studentId} className={`hover:bg-gray-50 transition-colors ${mark.status === 'absent' ? 'bg-red-50' : ''}`}>
                      <td className="px-4 py-3 text-gray-800 font-medium">{index + 1}</td>
                      <td className="px-4 py-3 font-semibold text-blue-600">{mark.registerNo}</td>
                      <td className="px-4 py-3 text-gray-800">{mark.studentName}</td>
                      <td className="px-4 py-3">
                        <input 
                          type="text"
                          value={mark.internalMarks}
                          onChange={(e) => handleMarkChange(index, 'internalMarks', e.target.value)}
                          disabled={mark.status === 'absent'}
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center disabled:bg-gray-100 disabled:cursor-not-allowed"
                          placeholder="0-50"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input 
                          type="text"
                          value={mark.externalMarks}
                          onChange={(e) => handleMarkChange(index, 'externalMarks', e.target.value)}
                          disabled={mark.status === 'absent'}
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center disabled:bg-gray-100 disabled:cursor-not-allowed"
                          placeholder="0-100"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block px-3 py-1 rounded-lg font-semibold ${
                          mark.status === 'absent' 
                            ? 'bg-red-100 text-red-700' 
                            : mark.totalMarks !== '' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-gray-100 text-gray-500'
                        }`}>
                          {mark.totalMarks !== '' ? mark.totalMarks : '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <select
                          value={mark.status}
                          onChange={(e) => handleMarkChange(index, 'status', e.target.value)}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="present">Present</option>
                          <option value="absent">Absent</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="flex justify-between items-center mt-6 pt-4 border-t">
              <div className="text-sm text-gray-600">
                <p>Total Students: <span className="font-semibold">{marks.length}</span></p>
                <p>Absent: <span className="font-semibold text-red-600">{marks.filter(m => m.status === 'absent').length}</span></p>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowEntry(false)} 
                  className="btn-secondary px-6 flex items-center gap-2"
                >
                  <X className="w-5 h-5" />
                  Cancel
                </button>
                <button 
                  onClick={handleSave} 
                  className="btn-primary px-6 flex items-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Save Marks
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
