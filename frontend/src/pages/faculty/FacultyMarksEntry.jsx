import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Save, Printer, Eye, BookOpen, User, FileText, X, Trash2, Edit2 } from 'lucide-react';

export default function FacultyMarksEntry() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [savedReports, setSavedReports] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [examinations, setExaminations] = useState([]);
  const [filters, setFilters] = useState({
    courseType: 'UG',
    academicYear: '2025-2026'
  });
  const [marksData, setMarksData] = useState({});

  useEffect(() => {
    console.log('=== FacultyMarksEntry: Component mounted ===');
    console.log('Current user:', user);
    console.log('User role:', user?.role);
    console.log('Filters:', filters);
    fetchSubjects();
    fetchExaminations();
  }, [filters.courseType, filters.academicYear]);

  const fetchExaminations = async () => {
    try {
      const { data } = await api.get('/marks/examinations');
      setExaminations(data);
    } catch (error) {
      console.error('Error fetching examinations:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      console.log('=== Fetching subjects ===');
      console.log('Params:', { courseType: filters.courseType, academicYear: filters.academicYear });
      setLoading(true);
      
      // Always use the faculty-specific endpoint which filters by logged-in user
      const response = await api.get('/marks/faculty/subjects', {
        params: { 
          courseType: filters.courseType,
          academicYear: filters.academicYear
        }
      });
      
      console.log('API Response:', response);
      console.log('Data:', response.data);
      
      const data = response.data;
      setSubjects(data);
      
      console.log(`📚 Loaded ${data.length} subject(s) for ${user?.name} (${user?.role})`);
      
      if (data.length === 0) {
        toast.error('No subjects assigned to you. Please contact HOD to assign subjects.');
      } else {
        toast.success(`Loaded ${data.length} subject(s)`);
      }
    } catch (error) {
      console.error('❌ Error fetching subjects:', error);
      console.error('Response:', error.response);
      console.error('Data:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async (subjectId) => {
    if (!subjectId) {
      setStudents([]);
      setSelectedSubject(null);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get('/marks/faculty/students', {
        params: {
          subjectId,
          academicYear: filters.academicYear
        }
      });
      console.log('Students for subject:', data);
      setSelectedSubject(data.subject);
      setStudents(data.students || []);

      // Fetch existing marks for these students
      const { data: marksData } = await api.get('/marks', {
        params: {
          subjectId,
          academicYear: filters.academicYear
        }
      });

      // Initialize marks with existing data or empty values
      const initialMarks = {};
      (data.students || []).forEach(student => {
        const existingMark = marksData.find(m => m.student._id === student._id);
        initialMarks[student._id] = {
          internal: existingMark ? existingMark.internalMarks : '',
          external: existingMark ? existingMark.externalMarks : ''
        };
      });
      setMarksData(initialMarks);

      if ((data.students || []).length === 0) {
        toast.error('No students found for this subject. Check if students are enrolled in this course/year.');
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error(error.response?.data?.message || 'Failed to load students');
      setStudents([]);
      setSelectedSubject(null);
    } finally {
      setLoading(false);
    }
  };

  const [editingStudentId, setEditingStudentId] = useState(null);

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

  const handleDeleteMark = async (studentId, studentName) => {
    if (!confirm(`Are you sure you want to delete marks for ${studentName}?`)) {
      return;
    }

    try {
      await api.delete('/marks', {
        data: {
          studentId,
          subjectId: selectedSubject._id,
          academicYear: filters.academicYear
        }
      });
      toast.success('Marks deleted successfully');
      // Refresh marks data after deleting
      await fetchStudents(selectedSubject._id);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete marks');
    }
  };

  const handleEditMark = (studentId) => {
    setEditingStudentId(studentId);
  };

  const handleCancelEdit = () => {
    setEditingStudentId(null);
  };

  const handleSaveSingleMark = async (studentId, studentName) => {
    const mark = students.find(s => s._id === studentId);
    if (!mark) return;

    try {
      await api.post('/marks/faculty/save', {
        marks: [{
          studentId,
          studentName,
          internalMarks: marksData[studentId]?.internal || 0,
          externalMarks: marksData[studentId]?.external || 0
        }],
        subjectId: selectedSubject._id,
        academicYear: filters.academicYear
      });
      toast.success('Mark updated successfully');
      setEditingStudentId(null);
      // Refresh marks data after saving
      await fetchStudents(selectedSubject._id);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update marks');
    }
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
      internalMarks: marksData[student._id]?.internal || 0,
      externalMarks: marksData[student._id]?.external || 0
    }));

    setSaving(true);
    try {
      await api.post('/marks/faculty/save', {
        marks,
        subjectId: selectedSubject._id,
        academicYear: filters.academicYear
      });
      toast.success('Marks saved successfully');
      // Refresh marks data after saving
      await fetchStudents(selectedSubject._id);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save marks');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = (e) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (!selectedSubject || students.length === 0) {
      toast.error('Please select a subject and load students first');
      return;
    }

    console.log('Printing marks for:', selectedSubject.subjectName);
    console.log('Students:', students.length);
    console.log('Marks data:', marksData);

    // Generate print content directly
    const studentsRows = students.map((student, index) => {
      const internal = marksData[student._id]?.internal ?? '-';
      const external = marksData[student._id]?.external ?? '-';
      const total = calculateTotal(student._id) || '-';
      
      return `
      <tr>
        <td style="border: 1px solid #000; padding: 10px 8px; text-align: center;">${index + 1}</td>
        <td style="border: 1px solid #000; padding: 10px 8px; font-family: monospace;">${student.registerNo}</td>
        <td style="border: 1px solid #000; padding: 10px 8px; font-weight: 500;">${student.name}</td>
        <td style="border: 1px solid #000; padding: 10px 8px; text-align: center;">${internal}</td>
        <td style="border: 1px solid #000; padding: 10px 8px; text-align: center;">${external}</td>
        <td style="border: 1px solid #000; padding: 10px 8px; text-align: center; font-weight: bold; font-size: 14px;">${total}</td>
      </tr>
    `;
    }).join('');

    const printContent = `<!DOCTYPE html>
<html>
<head>
  <title>Marks Report - ${selectedSubject.subjectName}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
    .college-header { text-align: center; border-bottom: 3px double #000; padding-bottom: 15px; margin-bottom: 20px; }
    .college-header h1 { font-size: 26px; font-weight: bold; margin-bottom: 5px; }
    .report-title { text-align: center; background: #667eea; color: white; padding: 12px; margin-bottom: 20px; border-radius: 8px; }
    .report-title h2 { font-size: 20px; }
    .info-section { background: #f8f9fa; border: 2px solid #dee2e6; border-radius: 8px; padding: 15px; margin-bottom: 20px; }
    .info-section table { width: 100%; }
    .info-section td { padding: 6px 8px; border: none; }
    .marks-table { width: 100%; border-collapse: collapse; margin-bottom: 25px; }
    .marks-table thead { background: #667eea; color: white; }
    .marks-table th { border: 2px solid #000; padding: 12px 8px; font-weight: 600; text-align: left; font-size: 13px; }
    .marks-table th.text-center { text-align: center; }
    .marks-table td { border: 1px solid #000; padding: 10px 8px; font-size: 13px; }
    .marks-table tbody tr:nth-child(even) { background-color: #f8f9fa; }
    .signature-section { display: flex; justify-content: space-between; margin-top: 40px; padding-top: 20px; }
    .signature-box { text-align: center; width: 200px; }
    .signature-line { border-top: 2px solid #000; padding-top: 10px; font-weight: 600; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="college-header">
    <h1>MARKS STATEMENT</h1>
    <p>${selectedSubject.department?.name || 'Engineering Department'}</p>
  </div>
  
  <div class="report-title">
    <h2>📊 ${selectedSubject.subjectName} (${selectedSubject.subjectCode})</h2>
  </div>
  
  <div class="info-section">
    <table>
      <tr>
        <td><strong>Faculty:</strong></td>
        <td>${user.name}</td>
        <td><strong>Academic Year:</strong></td>
        <td>${filters.academicYear}</td>
      </tr>
      <tr>
        <td><strong>Class:</strong></td>
        <td>${getClassName(selectedSubject.year, selectedSubject.course)} - Sem ${selectedSubject.semester}</td>
        <td><strong>Course Type:</strong></td>
        <td>${selectedSubject.course}</td>
      </tr>
    </table>
  </div>
  
  <table class="marks-table">
    <thead>
      <tr>
        <th class="text-center" style="width: 50px;">S.No</th>
        <th>Register No</th>
        <th>Student Name</th>
        <th class="text-center" style="width: 80px;">Internal</th>
        <th class="text-center" style="width: 80px;">External</th>
        <th class="text-center" style="width: 70px;">Total</th>
      </tr>
    </thead>
    <tbody>
      ${studentsRows}
    </tbody>
  </table>
  
  <div class="signature-section">
    <div class="signature-box">
      <div class="signature-line">Faculty Signature</div>
    </div>
    <div class="signature-box">
      <div class="signature-line">HOD Signature</div>
    </div>
  </div>
</body>
</html>`;

    console.log('Print content length:', printContent.length);

    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=1000,height=800');
    if (!printWindow) {
      toast.error('Print popup was blocked. Please allow popups for this site.');
      return;
    }
    
    printWindow.document.open();
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Wait for content to load
    printWindow.onload = () => {
      console.log('Print window loaded');
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
      }, 250);
    };
  };

  const handleViewReports = async () => {
    if (!selectedSubject) {
      toast.error('Please select a subject first');
      return;
    }
    
    try {
      setLoading(true);
      const { data } = await api.get('/marks', {
        params: {
          subjectId: selectedSubject._id,
          academicYear: filters.academicYear
        }
      });
      
      // Group marks by exam name
      const reportsByExam = data.reduce((acc, mark) => {
        const examName = mark.examName || 'General';
        if (!acc[examName]) {
          acc[examName] = [];
        }
        acc[examName].push(mark);
        return acc;
      }, {});
      
      setSavedReports(reportsByExam);
      setShowReportModal(true);
    } catch (error) {
      toast.error('Failed to fetch saved reports');
    } finally {
      setLoading(false);
    }
  };

  const getClassName = (year, course) => {
    const yearMap = { 1: 'I', 2: 'II', 3: 'III' };
    return `${yearMap[year] || year} ${course}`;
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <h1 className="text-3xl font-bold text-gray-800">Mark Entry</h1>
          <div className="flex gap-2">
            <button
              onClick={handleViewReports}
              disabled={!selectedSubject}
              className="btn-secondary flex items-center gap-2 disabled:opacity-50"
              title="View Saved Marks Reports"
            >
              <Eye className="w-5 h-5" />
              View Reports
            </button>
            <button
              onClick={handleSave}
              disabled={!selectedSubject || saving}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save'}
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

        {/* Filters */}
        <div className="card no-print">
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    {subjects.length} Subject{subjects.length !== 1 ? 's' : ''} Assigned to You
                  </p>
                  <p className="text-xs text-blue-700">
                    Subjects assigned by HOD will appear here
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {subjects.length > 0 && (
                  <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-full">
                    {subjects.length}
                  </span>
                )}
              </div>
            </div>
          </div>
          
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
                onChange={(e) => setFilters({ ...filters, academicYear: e.target.value })}
                className="input-field"
              >
                <option value="2025-2026">2025-2026</option>
                <option value="2024-2025">2024-2025</option>
                <option value="2023-2024">2023-2024</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Subject (Your Assigned Subjects)
              </label>
              <div className="flex gap-2">
                <select
                  value={selectedSubject?._id || ''}
                  onChange={(e) => {
                    const subject = subjects.find(s => s._id === e.target.value);
                    setSelectedSubject(subject || null);
                    if (e.target.value) {
                      fetchStudents(e.target.value);
                    } else {
                      setStudents([]);
                    }
                  }}
                  className="input-field flex-1"
                  disabled={subjects.length === 0}
                >
                  <option value="">-- Select Your Subject --</option>
                  {subjects.map(subject => (
                    <option key={subject._id} value={subject._id}>
                      {subject.subjectName} ({subject.subjectCode}) - {getClassName(subject.year, subject.course)} - Sem {subject.semester}
                    </option>
                  ))}
                </select>
              </div>
              {subjects.length === 0 && (
                <p className="text-sm text-red-600 mt-1">
                  No subjects assigned. Please contact HOD to assign subjects.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Subject Info */}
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
                  <p className="font-semibold text-gray-800">{getClassName(selectedSubject.year, selectedSubject.course)} - Sem {selectedSubject.semester}</p>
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

        {/* Mark Entry Table */}
        {selectedSubject && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <User className="w-5 h-5" />
              Student Mark Entry - {selectedSubject.subjectCode}
              <span className="text-sm font-normal text-gray-500">
                ({students.length} student{students.length !== 1 ? 's' : ''})
              </span>
            </h2>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-gray-600">Loading students for {selectedSubject.subjectCode}...</p>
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
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {students.map((student, index) => {
                      const isEditing = editingStudentId === student._id;
                      return (
                      <tr key={student._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">{index + 1}</td>
                        <td className="px-4 py-3 font-mono text-sm">{student.registerNo}</td>
                        <td className="px-4 py-3 font-medium">{student.name}</td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={marksData[student._id]?.internal || ''}
                            onChange={(e) => handleMarkChange(student._id, 'internal', e.target.value)}
                            className={`w-full px-3 py-2 border rounded-lg text-center ${
                              isEditing 
                                ? 'border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white' 
                                : 'border-transparent bg-gray-50 text-gray-900 cursor-default'
                            }`}
                            placeholder="0"
                            disabled={!isEditing}
                            readOnly={!isEditing}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={marksData[student._id]?.external || ''}
                            onChange={(e) => handleMarkChange(student._id, 'external', e.target.value)}
                            className={`w-full px-3 py-2 border rounded-lg text-center ${
                              isEditing 
                                ? 'border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white' 
                                : 'border-transparent bg-gray-50 text-gray-900 cursor-default'
                            }`}
                            placeholder="0"
                            disabled={!isEditing}
                            readOnly={!isEditing}
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`font-bold text-lg ${calculateTotal(student._id) >= 50 ? 'text-green-600' : 'text-red-600'}`}>
                            {calculateTotal(student._id) || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex justify-center gap-1">
                            {!isEditing ? (
                              <>
                                <button
                                  onClick={() => handleEditMark(student._id)}
                                  className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                                  title="Edit marks"
                                >
                                  <Edit2 className="w-5 h-5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteMark(student._id, student.name)}
                                  className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-colors"
                                  title="Delete marks"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleSaveSingleMark(student._id, student.name)}
                                  className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50 transition-colors"
                                  title="Save changes"
                                >
                                  <Save className="w-5 h-5" />
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="text-gray-600 hover:text-gray-800 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                                  title="Cancel"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Reports Modal */}
        {showReportModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl my-8">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Eye className="w-6 h-6 text-indigo-600" />
                  Saved Marks Reports - {selectedSubject?.subjectName}
                </h2>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6 max-h-[70vh] overflow-y-auto">
                {Object.keys(savedReports).length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500 text-lg">No saved reports found</p>
                    <p className="text-gray-400 text-sm mt-2">Save marks first to view reports</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(savedReports).map(([examName, marks]) => (
                      <div key={examName} className="card border-2">
                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 border-b">
                          <h3 className="text-lg font-bold text-indigo-900">
                            📊 {examName}
                          </h3>
                          <p className="text-sm text-indigo-700 mt-1">
                            Academic Year: {filters.academicYear} | {marks.length} students
                          </p>
                        </div>
                        
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-3 py-2 text-left font-semibold">S.No</th>
                                <th className="px-3 py-2 text-left font-semibold">Register No</th>
                                <th className="px-3 py-2 text-left font-semibold">Student Name</th>
                                <th className="px-3 py-2 text-center font-semibold">Internal (50)</th>
                                <th className="px-3 py-2 text-center font-semibold">External (100)</th>
                                <th className="px-3 py-2 text-center font-semibold">Total</th>
                                <th className="px-3 py-2 text-center font-semibold">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {marks.map((mark, index) => (
                                <tr key={mark._id || index} className="border-b hover:bg-gray-50">
                                  <td className="px-3 py-2">{index + 1}</td>
                                  <td className="px-3 py-2 font-mono">{mark.student?.registerNo || '-'}</td>
                                  <td className="px-3 py-2 font-medium">{mark.student?.name || mark.studentName || '-'}</td>
                                  <td className="px-3 py-2 text-center">
                                    <span className={`px-2 py-1 rounded ${
                                      mark.internalMarks > 40 ? 'bg-green-100 text-green-800' :
                                      mark.internalMarks > 25 ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-red-100 text-red-800'
                                    }`}>
                                      {mark.internalMarks}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 text-center">
                                    <span className={`px-2 py-1 rounded ${
                                      mark.externalMarks > 80 ? 'bg-green-100 text-green-800' :
                                      mark.externalMarks > 50 ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-red-100 text-red-800'
                                    }`}>
                                      {mark.externalMarks}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 text-center font-bold">
                                    <span className={`${
                                      mark.totalMarks >= 50 ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                      {mark.totalMarks}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 text-center">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                                      mark.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                      {mark.status === 'present' ? '✓ Present' : '✗ Absent'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end gap-3">
                <button
                  onClick={() => setShowReportModal(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Print Styles */}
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
