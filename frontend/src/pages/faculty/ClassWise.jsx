import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ClassWise() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [filters, setFilters] = useState({ academicYear: '', courseType: '' });
  const [marksData, setMarksData] = useState([]);
  const [isUpdate, setIsUpdate] = useState(false);
  const [academicYears, setAcademicYears] = useState([]);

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

  const handleProceed = async () => {
    if (!filters.academicYear || !filters.courseType) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const { data } = await api.get('/marks/class-wise', { params: filters });
      
      if (data.length > 0) {
        setIsUpdate(true);
        // Group marks by student
        const grouped = data.reduce((acc, mark) => {
          const studentId = mark.student._id;
          if (!acc[studentId]) {
            acc[studentId] = {
              student: mark.student,
              subjects: []
            };
          }
          acc[studentId].subjects.push(mark);
          return acc;
        }, {});
        setMarksData(Object.values(grouped));
      } else {
        setIsUpdate(false);
        setMarksData([]);
      }
      
      setStep(2);
    } catch (error) {
      toast.error('Failed to fetch marks');
    }
  };

  const handleExternalChange = (studentIndex, subjectIndex, value) => {
    const newMarks = [...marksData];
    newMarks[studentIndex].subjects[subjectIndex].external = parseFloat(value) || 0;
    setMarksData(newMarks);
  };

  const handleSave = async () => {
    try {
      const marks = marksData.flatMap(student => 
        student.subjects.map(m => ({ markId: m._id, external: m.external }))
      );
      await api.post('/marks/class-wise', { marks });
      toast.success('Saved Successfully');
      navigate('/faculty/marks');
    } catch (error) {
      toast.error('Failed to save marks');
    }
  };

  const handleUpdate = async () => {
    try {
      const marks = marksData.flatMap(student => 
        student.subjects.map(m => ({ markId: m._id, external: m.external }))
      );
      await api.post('/marks/class-wise', { marks });
      toast.success('Updated Successfully');
      navigate('/faculty/marks');
    } catch (error) {
      toast.error('Failed to update marks');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Class Wise Marks Entry</h1>

        {step === 1 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Select Filters</h2>
            <div className="grid grid-cols-2 gap-4">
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
            <button onClick={handleProceed} className="btn-primary mt-4">Proceed</button>
          </div>
        )}

        {step === 2 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Marks Entry Form</h2>
            {marksData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3">S.No</th>
                      <th className="px-4 py-3">Register No / Name</th>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Internal</th>
                      <th className="px-4 py-3">External</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marksData.map((studentData, studentIndex) => (
                      <>
                        {studentData.subjects.map((mark, subjectIndex) => (
                          <tr key={mark._id} className={subjectIndex === 0 ? 'border-t-2 border-gray-300' : ''}>
                            {subjectIndex === 0 && (
                              <>
                                <td className="px-4 py-3 font-bold" rowSpan={studentData.subjects.length}>
                                  {studentIndex + 1}
                                </td>
                                <td className="px-4 py-3" rowSpan={studentData.subjects.length}>
                                  <div className="font-semibold">{studentData.student.registerNo}</div>
                                  <div className="text-gray-600">{studentData.student.name}</div>
                                </td>
                              </>
                            )}
                            <td className="px-4 py-3">
                              <div className="font-semibold text-blue-600">{mark.subject?.subjectCode}</div>
                              <div className="text-xs text-gray-600">{mark.subject?.subjectName}</div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-green-600">{mark.total.toFixed(2)}</td>
                            <td className="px-4 py-3">
                              <input 
                                type="number" 
                                value={mark.external || 0}
                                onChange={(e) => handleExternalChange(studentIndex, subjectIndex, e.target.value)}
                                className="w-24 px-2 py-1 border rounded"
                              />
                            </td>
                          </tr>
                        ))}
                      </>
                    ))}
                  </tbody>
                </table>
                <div className="flex gap-4 mt-4">
                  {isUpdate ? (
                    <button onClick={handleUpdate} className="btn-primary">Update</button>
                  ) : (
                    <button onClick={handleSave} className="btn-primary">Save</button>
                  )}
                  <button onClick={() => navigate('/faculty/marks')} className="btn-secondary">Cancel</button>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No marks data found. Please complete Subject Wise entry first.</p>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
