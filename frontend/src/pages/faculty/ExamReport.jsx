import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Printer } from 'lucide-react';

export default function ExamReport() {
  const [filters, setFilters] = useState({ courseType: 'UG', academicYear: '' });
  const [report, setReport] = useState([]);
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

  const fetchReport = async () => {
    if (!filters.academicYear) {
      toast.error('Please select academic year');
      return;
    }
    
    try {
      const { data } = await api.get('/marks/report', { params: filters });
      console.log('Report data:', data);
      
      // Group by student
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
      
      setReport(Object.values(grouped));
      if (!data || data.length === 0) {
        toast.error('No marks data found for selected filters');
      } else {
        toast.success(`Found ${Object.keys(grouped).length} students`);
      }
    } catch (error) {
      console.error('Report error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch report');
    }
  };

  const handlePrint = () => window.print();

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <h1 className="text-3xl font-bold">Exam Report</h1>
          <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
            <Printer className="w-5 h-5" /> Print
          </button>
        </div>

        <div className="card no-print space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <select value={filters.courseType} onChange={(e) => setFilters({...filters, courseType: e.target.value})} className="input-field">
              <option value="UG">UG</option>
              <option value="PG">PG</option>
            </select>
            <select value={filters.academicYear} onChange={(e) => setFilters({...filters, academicYear: e.target.value})} className="input-field">
              <option value="">Select Academic Year</option>
              {academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <button onClick={fetchReport} className="btn-primary">Generate Report</button>
        </div>

        {report.length > 0 ? (
          <div className="card">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">S.No</th>
                  <th className="px-4 py-3 text-left">Register No / Name</th>
                  <th className="px-4 py-3 text-left">Subject Code</th>
                  <th className="px-4 py-3 text-left">Subject Name</th>
                  <th className="px-4 py-3 text-left">Internal</th>
                  <th className="px-4 py-3 text-left">External</th>
                  <th className="px-4 py-3 text-left">Total</th>
                </tr>
              </thead>
              <tbody>
                {report.map((studentData, studentIndex) => (
                  <>
                    {studentData.subjects.map((mark, subjectIndex) => (
                      <tr key={mark._id} className={subjectIndex === 0 ? 'border-t-2 border-gray-300' : 'border-b'}>
                        {subjectIndex === 0 && (
                          <>
                            <td className="px-4 py-3 font-bold align-top" rowSpan={studentData.subjects.length}>
                              {studentIndex + 1}
                            </td>
                            <td className="px-4 py-3 align-top" rowSpan={studentData.subjects.length}>
                              <div className="font-semibold text-blue-600">{studentData.student.registerNo}</div>
                              <div className="text-gray-700">{studentData.student.name}</div>
                            </td>
                          </>
                        )}
                        <td className="px-4 py-3 font-semibold text-purple-600">{mark.subject?.subjectCode || '-'}</td>
                        <td className="px-4 py-3">{mark.subject?.subjectName || '-'}</td>
                        <td className="px-4 py-3 text-green-600 font-semibold">{mark.total ? mark.total.toFixed(2) : '0.00'}</td>
                        <td className="px-4 py-3 text-orange-600 font-semibold">{mark.external ? mark.external.toFixed(2) : '0.00'}</td>
                        <td className="px-4 py-3 font-bold text-indigo-600">{((mark.total || 0) + (mark.external || 0)).toFixed(2)}</td>
                      </tr>
                    ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card text-center py-8 text-gray-500">
            Click "Generate Report" to view exam results
          </div>
        )}
      </div>
    </Layout>
  );
}
