import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function SubjectWise() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [filters, setFilters] = useState({ academicYear: '', course: '', courseType: '' });
  const [submittedSubjects, setSubmittedSubjects] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [currentSubject, setCurrentSubject] = useState(null);
  const [academicYears, setAcademicYears] = useState([]);

  const formatMark = (value) => {
    const num = Number(value) || 0;
    return Number.isInteger(num) ? String(num) : num.toFixed(2);
  };

  useEffect(() => {
    fetchAcademicYears();
  }, []);

  const fetchAcademicYears = async () => {
    try {
      const { data } = await api.get('/students');
      const years = [...new Set(data.students?.map(s => s.academicYear).filter(Boolean))];
      setAcademicYears(years);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (step === 2 && filters.academicYear && filters.courseType) {
      fetchSubmittedSubjects();
    }
  }, [step]);

  const fetchSubmittedSubjects = async () => {
    try {
      const { data } = await api.get('/marks/submitted-subjects', { 
        params: { academicYear: filters.academicYear, courseType: filters.courseType } 
      });
      setSubmittedSubjects(data);
    } catch (error) {
      toast.error('Failed to fetch submitted subjects');
    }
  };

  const handleProceedStep1 = async () => {
    if (!filters.academicYear || !filters.course || !filters.courseType) {
      toast.error('Please fill all fields');
      return;
    }
    setStep(2);
  };

  const handleProceedStep2 = async () => {
    try {
      const { data: subjects } = await api.get('/marks/faculty/subjects', {
        params: { courseType: filters.courseType, academicYear: filters.academicYear }
      });
      setAvailableSubjects(subjects);
      setStep(3);
    } catch (error) {
      toast.error('Failed to fetch subjects');
    }
  };

  const handleProceedStep3 = async () => {
    if (!selectedSubject) {
      toast.error('Please select a subject');
      return;
    }
    
    const subject = availableSubjects.find(s => s._id === selectedSubject);
    setCurrentSubject(subject);
    
    try {
      const { data: students } = await api.get('/marks/students', { 
        params: { academicYear: filters.academicYear, courseType: filters.courseType } 
      });
      setStudents(students);
      
      // Fetch existing marks for this subject
      const { data: existingMarks } = await api.get('/marks', {
        params: {
          subjectId: selectedSubject,
          academicYear: filters.academicYear,
          courseType: filters.courseType
        }
      });
      
      // Map students with their existing marks or empty values
      const marksData = students.map(student => {
        const existing = existingMarks.find(m => m.student === student._id || m.student?._id === student._id);
        if (existing) {
          return {
            markId: existing._id,
            studentId: student._id,
            internal1: 0,
            internal2: 0,
            avg: 0,
            assignment: 0,
            attendance: 0,
            seminar: 0,
            total: existing.total || 0
          };
        }
        return {
          studentId: student._id,
          internal1: 0,
          internal2: 0,
          avg: 0,
          assignment: 0,
          attendance: 0,
          seminar: 0,
          total: 0
        };
      });
      
      setMarks(marksData);
      setStep(4);
    } catch (error) {
      toast.error('Failed to fetch students');
    }
  };

  const handleMarkChange = (index, value) => {
    const newMarks = [...marks];
    const numValue = Number(value || 0);

    if (numValue > 25) {
      toast.error('Internal mark maximum is 25');
      return;
    }

    newMarks[index].total = numValue;
    setMarks(newMarks);
  };

  const handleSave = async () => {
    try {
      await api.post('/marks/subject-wise', {
        marks,
        subjectId: currentSubject._id,
        academicYear: filters.academicYear,
        courseType: filters.courseType
      });
      toast.success('Saved Successfully');
      navigate('/faculty/marks');
    } catch (error) {
      toast.error('Failed to save marks');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Subject Wise Marks Entry</h1>

        {step === 1 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Select Filters</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Academic Year of Joining</label>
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
                <label className="block text-sm font-semibold mb-2">Course (Year)</label>
                <select 
                  value={filters.course} 
                  onChange={(e) => setFilters({...filters, course: e.target.value})} 
                  className="input-field"
                >
                  <option value="">Select</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Course Type</label>
                <select 
                  value={filters.courseType} 
                  onChange={(e) => setFilters({...filters, courseType: e.target.value})} 
                  className="input-field"
                >
                  <option value="">Select</option>
                  <option value="UG">UG</option>
                  <option value="PG">PG</option>
                </select>
              </div>
            </div>
            <button onClick={handleProceedStep1} className="btn-primary mt-4">Proceed</button>
          </div>
        )}

        {step >= 2 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Submitted Subject List</h2>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">S.No</th>
                  <th className="px-4 py-3 text-left">Subject Code</th>
                  <th className="px-4 py-3 text-left">Subject Name</th>
                </tr>
              </thead>
              <tbody>
                {submittedSubjects.length > 0 ? submittedSubjects.map((sub, i) => (
                  <tr key={sub._id}>
                    <td className="px-4 py-3">{i + 1}</td>
                    <td className="px-4 py-3">{sub.subjectCode}</td>
                    <td className="px-4 py-3">{sub.subjectName}</td>
                  </tr>
                )) : (
                  <tr><td colSpan="3" className="px-4 py-3 text-center text-gray-500">No subjects submitted yet</td></tr>
                )}
              </tbody>
            </table>
            {step === 2 && <button onClick={handleProceedStep2} className="btn-primary mt-4">Proceed</button>}
          </div>
        )}

        {step === 3 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">List of Subjects</h2>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">Select</th>
                  <th className="px-4 py-3 text-left">Subject Code</th>
                  <th className="px-4 py-3 text-left">Subject Name</th>
                </tr>
              </thead>
              <tbody>
                {availableSubjects.map(sub => (
                  <tr key={sub._id}>
                    <td className="px-4 py-3">
                      <input 
                        type="radio" 
                        name="subject"
                        checked={selectedSubject === sub._id}
                        onChange={() => setSelectedSubject(sub._id)}
                      />
                    </td>
                    <td className="px-4 py-3">{sub.subjectCode}</td>
                    <td className="px-4 py-3">{sub.subjectName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={handleProceedStep3} className="btn-primary mt-4">Proceed</button>
          </div>
        )}

        {step === 4 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Student Marks Entry - {currentSubject?.subjectName}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-2 py-3">S.No</th>
                    <th className="px-2 py-3">Register No</th>
                    <th className="px-2 py-3">Name</th>
                    <th className="px-2 py-3">Internal Mark (25)</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, i) => (
                    <tr key={student._id}>
                      <td className="px-2 py-3">{i + 1}</td>
                      <td className="px-2 py-3">{student.registerNo}</td>
                      <td className="px-2 py-3">{student.name}</td>
                      <td className="px-2 py-3">
                        <input 
                          type="number" 
                          value={marks[i]?.total ?? 0}
                          onChange={(e) => handleMarkChange(i, e.target.value)}
                          className="w-20 px-2 py-1 border rounded"
                          max="25"
                          min="0"
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-4 mt-4">
              <button onClick={handleSave} className="btn-primary">Save</button>
              <button onClick={() => navigate('/faculty/marks')} className="btn-secondary">Cancel</button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
