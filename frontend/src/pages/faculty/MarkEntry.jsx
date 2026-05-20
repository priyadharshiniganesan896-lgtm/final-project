import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BookOpen, Users, Clipboard, Calendar, ChevronDown, Save, ArrowLeft } from 'lucide-react';

export default function MarkEntry() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [examinations, setExaminations] = useState([]);
  const [students, setStudents] = useState([]);
  const [marksData, setMarksData] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const [filters, setFilters] = useState({
    academicYear: '',
    courseType: 'UG',
    year: '1'
  });
  const [currentSubject, setCurrentSubject] = useState(null);
  const [currentExam, setCurrentExam] = useState(null);

  useEffect(() => {
    fetchSubjects();
    fetchExaminations();
  }, []);

  const fetchSubjects = async () => {
    try {
      // For faculty, only fetch their assigned subjects
      const { data } = await api.get('/marks/faculty/subjects', {
        params: { courseType: 'UG' }
      });
      setSubjects(data);
    } catch (error) {
      toast.error('Failed to fetch subjects');
    }
  };

  const fetchExaminations = async () => {
    try {
      const { data } = await api.get('/examinations');
      setExaminations(data);
    } catch (error) {
      toast.error('Failed to fetch examinations');
    }
  };

  const handleProceed = async () => {
    if (!selectedSubject || !selectedExam) {
      toast.error('Please select both Subject and Examination');
      return;
    }

    const subject = subjects.find(s => s._id === selectedSubject);
    const exam = examinations.find(e => e._id === selectedExam);
    setCurrentSubject(subject);
    setCurrentExam(exam);

    try {
      setLoading(true);
      const { data: studentsData } = await api.get('/marks/students', {
        params: { academicYear: filters.academicYear, courseType: filters.courseType }
      });
      
      const filteredStudents = studentsData.filter(s => s.yearOfStudy === filters.year);
      setStudents(filteredStudents);

      const { data: existingMarks } = await api.get('/marks', {
        params: {
          subjectId: selectedSubject,
          examId: selectedExam,
          academicYear: filters.academicYear,
          courseType: filters.courseType
        }
      });

      const marks = filteredStudents.map(student => {
        const existing = existingMarks.find(m => 
          m.student === student._id || m.student?._id === student._id
        );
        if (existing) {
          return {
            markId: existing._id,
            studentId: student._id,
            marks: existing.total || existing.internal1 || 0
          };
        }
        return {
          studentId: student._id,
          marks: 0
        };
      });

      setMarksData(marks);
      setStep(2);
    } catch (error) {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (index, value) => {
    const newMarks = [...marksData];
    newMarks[index].marks = Number(value) || 0;
    setMarksData(newMarks);
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const marksPayload = marksData.map(m => ({
        studentId: m.studentId,
        marks: m.marks,
        markId: m.markId
      }));

      await api.post('/marks/with-exam', {
        marks: marksPayload,
        subjectId: selectedSubject,
        examId: selectedExam,
        academicYear: filters.academicYear,
        courseType: filters.courseType,
        staffId: user._id
      });

      toast.success('Marks saved successfully');
      navigate('/faculty/dashboard');
    } catch (error) {
      toast.error('Failed to save marks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/faculty/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Mark Entry</h1>
            <p className="text-gray-500 text-sm">Enter marks for your assigned subjects</p>
          </div>
        </div>

        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Clipboard className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-800">Select Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Academic Year *</label>
                <input
                  type="text"
                  value={filters.academicYear}
                  onChange={(e) => setFilters({ ...filters, academicYear: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 2025-2026"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Course Type *</label>
                <select
                  value={filters.courseType}
                  onChange={(e) => setFilters({ ...filters, courseType: e.target.value })}
                  className="input-field"
                >
                  <option value="UG">UG</option>
                  <option value="PG">PG</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year *</label>
                <select
                  value={filters.year}
                  onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                  className="input-field"
                >
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select Subject</option>
                  {subjects.map(sub => (
                    <option key={sub._id} value={sub._id}>
                      {sub.subjectCode} - {sub.subjectName}
                    </option>
                  ))}
                </select>
                {subjects.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">No subjects assigned to you</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Examination *</label>
                <select
                  value={selectedExam}
                  onChange={(e) => setSelectedExam(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select Examination</option>
                  {examinations.map(exam => (
                    <option key={exam._id} value={exam._id}>
                      {exam.examName} ({exam.examType})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleProceed}
              disabled={loading || !selectedSubject || !selectedExam || !filters.academicYear}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <>
                  Proceed <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="card bg-gradient-to-r from-blue-50 to-indigo-50">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-800">{currentSubject?.subjectName}</h3>
                  <p className="text-gray-600 text-sm">{currentSubject?.subjectCode}</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span className="font-medium">{currentExam?.examName}</span>
                  <span className="text-gray-500">({currentExam?.examType})</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="font-bold text-lg text-gray-800 mb-4">Student Marks Entry</h3>
              
              {students.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No students found for the selected criteria
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600">S.No</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600">Register No</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600">Student Name</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600">Mark (out of 25)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student, index) => (
                        <tr key={student._id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3">{index + 1}</td>
                          <td className="px-4 py-3 font-medium">{student.registerNo}</td>
                          <td className="px-4 py-3">{student.name}</td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={marksData[index]?.marks || 0}
                              onChange={(e) => handleMarkChange(index, e.target.value)}
                              className="w-24 px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                              min="0"
                              max="25"
                              placeholder="0"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="btn-primary flex items-center gap-2"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Save Marks
                    </>
                  )}
                </button>
                <button
                  onClick={() => setStep(1)}
                  className="btn-secondary"
                >
                  Back
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
