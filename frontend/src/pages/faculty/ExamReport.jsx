import { useState, useEffect, useRef } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Printer, Save, Eye } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ExamReport() {
  const { user } = useAuth();
  const printRef = useRef();
  
  const [selectedSubject, setSelectedSubject] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [students, setStudents] = useState([]);
  const [subjectInfo, setSubjectInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [marksData, setMarksData] = useState({});

  useEffect(() => {
    fetchAcademicYears();
  }, []);

  useEffect(() => {
    if (selectedYear) {
      fetchFacultySubjects();
    }
  }, [selectedYear]);

  useEffect(() => {
    if (selectedSubject) {
      fetchStudentsForSubject();
    }
  }, [selectedSubject]);

  const fetchAcademicYears = async () => {
    try {
      const { data } = await api.get('/students');
      const years = [...new Set(data.students?.map(s => s.academicYear).filter(Boolean))];
      const currentYear = new Date().getFullYear();
      const nextYear = currentYear + 1;
      const currentAcademicYear = `${currentYear}-${nextYear}`;
      if (!years.includes(currentAcademicYear)) {
        years.unshift(currentAcademicYear);
      }
      setAcademicYears(years.sort());
      setSelectedYear(currentAcademicYear);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFacultySubjects = async () => {
    try {
      const { data } = await api.get('/marks/faculty-subjects', {
        params: { academicYear: selectedYear }
      });
      setSubjects(data);
      if (data.length > 0) {
        setSelectedSubject(data[0]._id);
      } else {
        setSelectedSubject('');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch your assigned subjects');
    }
  };

  const fetchStudentsForSubject = async () => {
    if (!selectedSubject) return;
    setLoading(true);
    try {
      const { data } = await api.get('/marks/students-by-subject', {
        params: { subjectId: selectedSubject, academicYear: selectedYear }
      });
      setSubjectInfo(data.subject);
      
      const initialMarks = {};
      data.students.forEach(student => {
        initialMarks[student._id] = {
          internal: student.marks?.total || '',
          external: student.marks?.external || '',
          total: (Number(student.marks?.total || 0) + Number(student.marks?.external || 0))
        };
      });
      setMarksData(initialMarks);
      setStudents(data.students);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const handleMarksChange = (studentId, field, value) => {
    const internal = field === 'internal' ? (value === '' ? 0 : Number(value)) : (marksData[studentId]?.internal || 0);
    const external = field === 'external' ? (value === '' ? 0 : Number(value)) : (marksData[studentId]?.external || 0);
    const total = internal + external;

    setMarksData(prev => ({
      ...prev,
      [studentId]: {
        internal: field === 'internal' ? value : (marksData[studentId]?.internal || ''),
        external: field === 'external' ? value : (marksData[studentId]?.external || ''),
        total
      }
    }));
  };

  const handleSave = async () => {
    if (!selectedSubject || !selectedYear) {
      toast.error('Please select a subject');
      return;
    }

    const marks = students.map(student => ({
      studentId: student._id,
      studentName: student.name,
      internal: marksData[student._id]?.internal === '' ? 0 : Number(marksData[student._id]?.internal || 0),
      external: marksData[student._id]?.external === '' ? 0 : Number(marksData[student._id]?.external || 0)
    }));

    try {
      await api.post('/marks/save-internal-external', {
        marks,
        subjectId: selectedSubject,
        academicYear: selectedYear,
        courseType: subjectInfo?.course
      });
      toast.success('Marks saved successfully');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to save marks');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handlePreview = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <h1 className="text-3xl font-bold">Mark Entry & Reports</h1>
        </div>

        <div className="card no-print space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Academic Year</label>
              <select 
                value={selectedYear} 
                onChange={(e) => setSelectedYear(e.target.value)}
                className="input-field"
              >
                <option value="">Select Academic Year</option>
                {academicYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Subject</label>
              <select 
                value={selectedSubject} 
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="input-field"
                disabled={subjects.length === 0}
              >
                <option value="">Select Subject</option>
                {subjects.map(sub => (
                  <option key={sub._id} value={sub._id}>
                    {sub.subjectName} ({sub.subjectCode}) - Year {sub.year}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Class</label>
              <div className="input-field bg-gray-100">
                {subjectInfo ? (
                  <span>{subjectInfo.year} Year {subjectInfo.course}</span>
                ) : (
                  <span className="text-gray-400">Select a subject</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {selectedSubject && subjectInfo && (
          <div className="card no-print">
            <div className="bg-blue-50 p-4 rounded-lg mb-4">
              <h3 className="font-bold text-lg text-blue-800">Subject Information</h3>
              <div className="grid grid-cols-3 gap-4 mt-2">
                <div>
                  <span className="text-sm text-gray-600">Subject Name:</span>
                  <p className="font-semibold">{subjectInfo.subjectName}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Subject Code:</span>
                  <p className="font-semibold">{subjectInfo.subjectCode}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Class:</span>
                  <p className="font-semibold">{subjectInfo.year} Year {subjectInfo.course}</p>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">Loading students...</div>
            ) : students.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No students found</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">S.No</th>
                      <th className="px-4 py-3 text-left">Student Name</th>
                      <th className="px-4 py-3 text-left w-32">Internal Marks (Max 50)</th>
                      <th className="px-4 py-3 text-left w-32">External Marks (Max 100)</th>
                      <th className="px-4 py-3 text-left w-32">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student, index) => (
                      <tr key={student._id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{index + 1}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{student.name}</div>
                          <div className="text-xs text-gray-500">{student.registerNo}</div>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={marksData[student._id]?.internal || ''}
                            onChange={(e) => handleMarksChange(student._id, 'internal', e.target.value)}
                            className="input-field w-24"
                            placeholder="0-50"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={marksData[student._id]?.external || ''}
                            onChange={(e) => handleMarksChange(student._id, 'external', e.target.value)}
                            className="input-field w-24"
                            placeholder="0-100"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold text-lg ${
                            marksData[student._id]?.total >= 50 ? 'text-green-600' : 
                            marksData[student._id]?.total >= 35 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {marksData[student._id]?.total || 0}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex gap-4 mt-6 no-print">
              <button onClick={handleSave} className="btn-primary flex items-center gap-2">
                <Save className="w-5 h-5" /> Save
              </button>
              <button onClick={handlePreview} className="btn-secondary flex items-center gap-2">
                <Eye className="w-5 h-5" /> Preview
              </button>
              <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
                <Printer className="w-5 h-5" /> Print
              </button>
            </div>
          </div>
        )}

        {selectedSubject && subjectInfo && (
          <div ref={printRef} className="print:block hidden">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold">MARKS STATEMENT</h2>
              <p className="text-sm">Academic Year: {selectedYear}</p>
            </div>
            
            <div className="mb-4">
              <table className="w-full text-sm">
                <tbody>
                  <tr>
                    <td className="py-1"><strong>Faculty Name:</strong> {user?.name || 'N/A'}</td>
                    <td className="py-1"><strong>Subject Name:</strong> {subjectInfo.subjectName}</td>
                  </tr>
                  <tr>
                    <td className="py-1"><strong>Subject Code:</strong> {subjectInfo.subjectCode}</td>
                    <td className="py-1"><strong>Class:</strong> {subjectInfo.year} Year {subjectInfo.course}</td>
                  </tr>
                  <tr>
                    <td className="py-1"><strong>Date:</strong> {currentDate}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <table className="w-full text-sm border-collapse border border-black">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-black px-4 py-2 text-left">S.No</th>
                  <th className="border border-black px-4 py-2 text-left">Student Name</th>
                  <th className="border border-black px-4 py-2 text-center">Internal</th>
                  <th className="border border-black px-4 py-2 text-center">External</th>
                  <th className="border border-black px-4 py-2 text-center">Total</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student._id}>
                    <td className="border border-black px-4 py-2">{index + 1}</td>
                    <td className="border border-black px-4 py-2">
                      {student.name}
                      <span className="text-xs text-gray-500 ml-2">({student.registerNo})</span>
                    </td>
                    <td className="border border-black px-4 py-2 text-center">
                      {marksData[student._id]?.internal || '-'}
                    </td>
                    <td className="border border-black px-4 py-2 text-center">
                      {marksData[student._id]?.external || '-'}
                    </td>
                    <td className="border border-black px-4 py-2 text-center font-bold">
                      {marksData[student._id]?.total || 0}
                    </td>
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
              <div className="text-center">
                <div className="border-t border-black w-40 pt-2">Principal Signature</div>
              </div>
            </div>
          </div>
        )}

        {!selectedSubject && subjects.length === 0 && selectedYear && (
          <div className="card text-center py-8">
            <p className="text-gray-500">
              No subjects assigned to you for the selected academic year.
              <br />
              Please contact the administrator.
            </p>
          </div>
        )}
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-block { display: block !important; }
          body { font-size: 12px; }
          .card { box-shadow: none; border: 1px solid #ddd; }
        }
      `}</style>
    </Layout>
  );
}
