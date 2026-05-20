import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Save, Printer, Eye, BookOpen, User, FileText } from 'lucide-react';

export default function HODMarksEntry() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [filters, setFilters] = useState({
    courseType: 'UG',
    academicYear: '2025-2026'
  });
  const [marksData, setMarksData] = useState({});
  const printRef = useRef();

  useEffect(() => {
    fetchSubjects();
  }, [filters.courseType, user?.department]);

  const fetchSubjects = async () => {
    try {
      const { data } = await api.get('/subjects', {
        params: { 
          department: user?.department,
          courseType: filters.courseType 
        }
      });
      setSubjects(data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchStudents = async (subjectId) => {
    if (!subjectId) return;
    setLoading(true);
    try {
      const { data } = await api.get('/marks/students', {
        params: { 
          academicYear: filters.academicYear,
          courseType: filters.courseType
        }
      });
      
      const subject = subjects.find(s => s._id === subjectId);
      const filteredStudents = (data.students || [])
        .filter(s => s.yearOfStudy === String(subject?.year))
        .sort((a, b) => a.name.localeCompare(b.name));
      
      setSelectedSubject(subject);
      setStudents(filteredStudents);
      
      const { data: existingMarks } = await api.get('/marks', {
        params: { 
          subjectId: subjectId,
          academicYear: filters.academicYear
        }
      });
      
      const marksMap = {};
      existingMarks.forEach(m => {
        marksMap[m.student._id || m.student] = {
          internal: m.total ?? '',
          external: m.external ?? ''
        };
      });
      setMarksData(marksMap);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (studentId, field, value) => {
    const numValue = value === '' ? '' : Math.max(0, parseFloat(value) || 0);
    setMarksData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: numValue
      }
    }));
  };

  const calculateTotal = (studentId) => {
    const marks = marksData[studentId];
    if (!marks || marks.internal === '' || marks.external === '') return '';
    const internal = parseFloat(marks.internal) || 0;
    const external = parseFloat(marks.external) || 0;
    return (internal + external).toFixed(2);
  };

  const handleSave = async () => {
    const marks = students.map(student => ({
      studentId: student._id,
      studentName: student.name,
      internal: marksData[student._id]?.internal || 0,
      external: marksData[student._id]?.external || 0
    }));

    setSaving(true);
    try {
      await api.post('/marks/hod/save', {
        marks,
        subjectId: selectedSubject._id,
        academicYear: filters.academicYear,
        courseType: filters.courseType,
        year: selectedSubject.year
      });
      toast.success('Marks saved successfully');
      fetchStudents(selectedSubject._id);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save marks');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    setShowPreview(true);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const getClassName = (year, course) => {
    const yearMap = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
    return `${yearMap[year] || year} ${course}`;
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <h1 className="text-3xl font-bold text-gray-800">Mark Entry</h1>
          <div className="flex gap-2">
            <button 
              onClick={handleSave} 
              disabled={!selectedSubject || saving}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button 
              onClick={() => setShowPreview(true)} 
              disabled={!selectedSubject}
              className="btn-secondary flex items-center gap-2 disabled:opacity-50"
            >
              <Eye className="w-5 h-5" />
              Preview
            </button>
            <button 
              onClick={handlePrint} 
              disabled={!selectedSubject}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              <Printer className="w-5 h-5" />
              Print
            </button>
          </div>
        </div>

        <div className="card no-print">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course Type</label>
              <select 
                value={filters.courseType} 
                onChange={(e) => {
                  setFilters({ ...filters, courseType: e.target.value });
                  setSelectedSubject(null);
                  setStudents([]);
                }}
                className="input-field"
              >
                <option value="UG">UG (Undergraduate)</option>
                <option value="PG">PG (Postgraduate)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
              <select 
                value={filters.academicYear} 
                onChange={(e) => {
                  setFilters({ ...filters, academicYear: e.target.value });
                  setSelectedSubject(null);
                  setStudents([]);
                }}
                className="input-field"
              >
                <option value="2025-2026">2025-2026</option>
                <option value="2024-2025">2024-2025</option>
                <option value="2023-2024">2023-2024</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
              <select 
                value={selectedSubject?._id || ''} 
                onChange={(e) => {
                  if (e.target.value) {
                    fetchStudents(e.target.value);
                  } else {
                    setSelectedSubject(null);
                    setStudents([]);
                  }
                }}
                className="input-field"
              >
                <option value="">Select Subject</option>
                {subjects.map(subject => (
                  <option key={subject._id} value={subject._id}>
                    {subject.subjectName} ({subject.subjectCode}) - {getClassName(subject.year, subject.course)} - Sem {subject.semester}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {selectedSubject && (
          <div className="card bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-xs text-gray-500">Subject Name</p>
                  <p className="font-semibold text-gray-800">{selectedSubject.subjectName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-xs text-gray-500">Subject Code</p>
                  <p className="font-semibold text-gray-800">{selectedSubject.subjectCode}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-xs text-gray-500">Class</p>
                  <p className="font-semibold text-gray-800">
                    {getClassName(selectedSubject.year, selectedSubject.course)} - Sem {selectedSubject.semester}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-xs text-gray-500">Academic Year</p>
                  <p className="font-semibold text-gray-800">{filters.academicYear}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedSubject && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <User className="w-5 h-5" />
              Student Mark Entry
              <span className="text-sm font-normal text-gray-500">({students.length} students)</span>
            </h2>
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : students.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No students found for this subject</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full" id="marks-table">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">S.No</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Register No</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Internal (50)</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">External (100)</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {students.map((student, index) => (
                      <tr key={student._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">{index + 1}</td>
                        <td className="px-4 py-3 font-mono text-sm">{student.registerNo}</td>
                        <td className="px-4 py-3 font-medium">{student.name}</td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={marksData[student._id]?.internal ?? ''}
                            onChange={(e) => handleMarkChange(student._id, 'internal', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-center"
                            placeholder="0"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={marksData[student._id]?.external ?? ''}
                            onChange={(e) => handleMarkChange(student._id, 'external', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-center"
                            placeholder="0"
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`font-bold text-lg ${calculateTotal(student._id) >= 50 ? 'text-green-600' : 'text-red-600'}`}>
                            {calculateTotal(student._id) || '-'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {showPreview && selectedSubject && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                <h2 className="text-xl font-bold">Marks Report Preview</h2>
                <div className="flex gap-2">
                  <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
                    <Printer className="w-4 h-4" /> Print
                  </button>
                  <button onClick={() => setShowPreview(false)} className="btn-secondary">Close</button>
                </div>
              </div>
              
              <div ref={printRef} className="p-6" id="print-area">
                <div className="text-center border-b-2 border-black pb-4 mb-6">
                  <h1 className="text-2xl font-bold">MARKS STATEMENT</h1>
                  <p className="text-lg mt-2">{user.name}</p>
                </div>

                <div className="mb-6">
                  <table className="w-full">
                    <tbody>
                      <tr>
                        <td className="py-1"><strong>Subject Name:</strong></td>
                        <td className="py-1">{selectedSubject.subjectName}</td>
                        <td className="py-1"><strong>Subject Code:</strong></td>
                        <td className="py-1">{selectedSubject.subjectCode}</td>
                      </tr>
                      <tr>
                        <td className="py-1"><strong>Class:</strong></td>
                        <td className="py-1">{getClassName(selectedSubject.year, selectedSubject.course)}</td>
                        <td className="py-1"><strong>Academic Year:</strong></td>
                        <td className="py-1">{filters.academicYear}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <table className="w-full border-collapse border border-black">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-black px-2 py-2 text-left">S.No</th>
                      <th className="border border-black px-2 py-2 text-left">Register No</th>
                      <th className="border border-black px-2 py-2 text-left">Student Name</th>
                      <th className="border border-black px-2 py-2 text-center">Internal (50)</th>
                      <th className="border border-black px-2 py-2 text-center">External (100)</th>
                      <th className="border border-black px-2 py-2 text-center">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student, index) => (
                      <tr key={student._id}>
                        <td className="border border-black px-2 py-1">{index + 1}</td>
                        <td className="border border-black px-2 py-1">{student.registerNo}</td>
                        <td className="border border-black px-2 py-1">{student.name}</td>
                        <td className="border border-black px-2 py-1 text-center">{marksData[student._id]?.internal || '-'}</td>
                        <td className="border border-black px-2 py-1 text-center">{marksData[student._id]?.external || '-'}</td>
                        <td className="border border-black px-2 py-1 text-center font-bold">{calculateTotal(student._id) || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-8 flex justify-between">
                  <div className="text-center">
                    <div className="border-t border-black w-40 pt-2">Faculty Signature</div>
                  </div>
                  <div className="text-center">
                    <div className="border-t border-black w-40 pt-2">HOD Signature</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @media print {
            .no-print { display: none !important; }
            body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            #print-area { padding: 0 !important; }
            .card { box-shadow: none !important; border: none !important; }
          }
        `}</style>
      </div>
    </Layout>
  );
}
