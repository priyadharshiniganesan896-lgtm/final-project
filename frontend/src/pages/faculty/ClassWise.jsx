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
  const [subjects, setSubjects] = useState([]);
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
        const subjectMap = new Map();
        const studentMap = new Map();

        data.forEach((mark) => {
          const studentId = mark?.student?._id;
          const subjectId = mark?.subject?._id;
          if (!studentId || !subjectId) return;

          if (!subjectMap.has(subjectId)) {
            subjectMap.set(subjectId, mark.subject);
          }

          if (!studentMap.has(studentId)) {
            studentMap.set(studentId, {
              student: mark.student,
              marksBySubject: {}
            });
          }

          studentMap.get(studentId).marksBySubject[subjectId] = {
            ...mark,
            external: mark.external ?? 0
          };
        });

        const subjectList = Array.from(subjectMap.values()).sort((a, b) =>
          String(a.subjectCode || '').localeCompare(String(b.subjectCode || ''))
        );
        const studentList = Array.from(studentMap.values()).sort((a, b) =>
          String(a.student?.registerNo || '').localeCompare(String(b.student?.registerNo || ''))
        );

        setSubjects(subjectList);
        setMarksData(studentList);
      } else {
        setIsUpdate(false);
        setMarksData([]);
        setSubjects([]);
      }
      
      setStep(2);
    } catch (error) {
      toast.error('Failed to fetch marks');
    }
  };

  const handleExternalChange = (studentIndex, subjectId, value) => {
    const parsed = Number(value || 0);
    if (parsed > 25) {
      toast.error('Maximum mark is 25');
      return;
    }
    const newMarks = [...marksData];
    const currentMark = newMarks[studentIndex]?.marksBySubject?.[subjectId];
    if (!currentMark) return;
    currentMark.external = parsed;
    setMarksData(newMarks);
  };

  const handleSave = async () => {
    try {
      const marks = marksData.flatMap(student => 
        Object.values(student.marksBySubject).map(m => ({ markId: m._id, external: m.external }))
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
        Object.values(student.marksBySubject).map(m => ({ markId: m._id, external: m.external }))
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
            <h2 className="text-xl font-bold mb-4">Class Wise Marks Entry</h2>
            {marksData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-max text-sm border border-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 border border-gray-300 text-left" rowSpan={2}>S.No</th>
                      <th className="px-4 py-3 border border-gray-300 text-left" rowSpan={2}>Register Number</th>
                      <th className="px-4 py-3 border border-gray-300 text-left" rowSpan={2}>Student Name</th>
                      {subjects.map((subject) => (
                        <th key={subject._id} className="px-4 py-3 border border-gray-300 text-center" colSpan={2}>
                          <div className="font-semibold">{subject.subjectCode || '-'}</div>
                          <div className="text-xs text-gray-600 font-normal">{subject.subjectName || ''}</div>
                        </th>
                      ))}
                    </tr>
                    <tr>
                      {subjects.flatMap((subject) => [
                        <th key={`${subject._id}-int`} className="px-4 py-2 border border-gray-300 text-center">Int</th>,
                        <th key={`${subject._id}-ext`} className="px-4 py-2 border border-gray-300 text-center">Ext</th>
                      ])}
                    </tr>
                  </thead>
                  <tbody>
                    {marksData.map((studentData, studentIndex) => (
                      <tr key={studentData.student?._id || studentIndex} className="hover:bg-gray-50">
                        <td className="px-4 py-3 border border-gray-300">{studentIndex + 1}</td>
                        <td className="px-4 py-3 border border-gray-300 font-semibold">{studentData.student?.registerNo || '-'}</td>
                        <td className="px-4 py-3 border border-gray-300">{studentData.student?.name || '-'}</td>

                        {subjects.flatMap((subject) => {
                          const mark = studentData.marksBySubject?.[subject._id];
                          return [
                            <td key={`${studentData.student?._id}-${subject._id}-int`} className="px-4 py-3 border border-gray-300 text-center font-semibold text-green-700">
                              {mark ? Number(mark.total || 0).toFixed(2) : '-'}
                            </td>,
                            <td key={`${studentData.student?._id}-${subject._id}-ext`} className="px-4 py-3 border border-gray-300 text-center">
                              <input
                                type="number"
                                value={mark ? mark.external ?? 0 : ''}
                                onChange={(e) => handleExternalChange(studentIndex, subject._id, e.target.value)}
                                className="w-20 px-2 py-1 border rounded text-center"
                                max="25"
                                min="0"
                                disabled={!mark}
                              />
                            </td>
                          ];
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No marks data found. Please complete Subject Wise entry first.</p>
            )}

            {marksData.length > 0 && (
              <div className="flex gap-4 mt-4">
                <button onClick={isUpdate ? handleUpdate : handleSave} className="btn-primary">Update</button>
                <button onClick={() => navigate('/faculty/marks')} className="btn-secondary">Cancel</button>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
