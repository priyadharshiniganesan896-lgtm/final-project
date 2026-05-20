import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

const COLLEGE_NAME = 'GASCV';
const LOGO_SRC = '/ChatGPT Image Mar 3, 2026, 01_08_21 PM.png';

const gradeFromTotal = (total) => {
  if (total >= 90) return 'A+';
  if (total >= 80) return 'A';
  if (total >= 70) return 'B+';
  if (total >= 60) return 'B';
  if (total >= 50) return 'C';
  return 'F';
};

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-GB');
};

export default function StudentSubjectReportPrint() {
  const [searchParams] = useSearchParams();
  const registerNo = searchParams.get('registerNo') || '';
  const [examType, setExamType] = useState('Internal');
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedRegisterNo, setSelectedRegisterNo] = useState(registerNo);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedRegisterNo) fetchMarks(selectedRegisterNo);
  }, [selectedRegisterNo]);

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/students', { params: { limit: 500 } });
      setStudents(data.students || []);
      if (!selectedRegisterNo && data.students?.length) {
        setSelectedRegisterNo(data.students[0].registerNo);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load students');
    }
  };

  const fetchMarks = async (regNo) => {
    try {
      const { data } = await api.get(`/marks/student/${regNo}`);
      setMarks(data || []);
      if (data?.length) {
        setSelectedSubjectId(data[0].subject?._id || '');
      }
    } catch (error) {
      console.error(error);
      setMarks([]);
      toast.error('Failed to load student marks');
    }
  };

  const selectedStudent = useMemo(
    () => students.find((student) => student.registerNo === selectedRegisterNo),
    [students, selectedRegisterNo]
  );

  const subjectRows = useMemo(
    () => marks.filter((item) => item.subject?._id === selectedSubjectId),
    [marks, selectedSubjectId]
  );

  const row = subjectRows[0];
  const internal = row?.total || 0;
  const external = row?.external || 0;
  const total = internal + external;
  const grade = gradeFromTotal(total);
  const result = total >= 50 ? 'Pass' : 'Fail';

  return (
    <div className="bg-gray-100 min-h-screen py-6">
      <div className="no-print fixed right-4 top-4 z-50 flex gap-3">
        <button onClick={() => window.history.back()} className="btn-secondary px-5 py-2">Back</button>
        <button onClick={() => window.print()} className="btn-primary px-5 py-2">Print</button>
      </div>

      <div className="no-print max-w-5xl mx-auto mb-4 bg-white rounded-lg p-4 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3">
        <select className="input-field" value={selectedRegisterNo} onChange={(event) => setSelectedRegisterNo(event.target.value)}>
          {students.map((student) => (
            <option key={student._id} value={student.registerNo}>{student.registerNo} - {student.name}</option>
          ))}
        </select>
        <select className="input-field" value={selectedSubjectId} onChange={(event) => setSelectedSubjectId(event.target.value)}>
          {marks.map((item) => (
            <option key={item._id} value={item.subject?._id}>{item.subject?.subjectCode} - {item.subject?.subjectName}</option>
          ))}
        </select>
        <select className="input-field" value={examType} onChange={(event) => setExamType(event.target.value)}>
          <option value="Internal">Internal</option>
          <option value="External">External</option>
        </select>
      </div>

      <div className="printable report-page bg-white mx-auto">
        <header className="border-b-2 border-gray-700 pb-4 mb-5">
          <div className="flex items-center justify-between">
            <img src={LOGO_SRC} alt="College Logo" className="w-16 h-16 object-contain" />
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold tracking-wide">{COLLEGE_NAME}</h1>
              <p className="text-sm text-gray-700">Student Subject Report</p>
            </div>
            <div className="text-right text-xs text-gray-700">
              <p>Date</p>
              <p className="font-semibold">{formatDate(new Date())}</p>
            </div>
          </div>
        </header>

        <main className="space-y-4 text-sm">
          <div className="border border-gray-400 p-3 grid grid-cols-2 gap-3">
            <p><span className="font-semibold">Student Name:</span> {selectedStudent?.name || '-'}</p>
            <p><span className="font-semibold">Roll Number:</span> {selectedStudent?.rollNo || selectedStudent?.registerNo || '-'}</p>
            <p><span className="font-semibold">Class:</span> {selectedStudent?.yearOfStudy ? `${selectedStudent.yearOfStudy} Year` : '-'}</p>
            <p><span className="font-semibold">Department:</span> {selectedStudent?.branch || selectedStudent?.department?.branch || '-'}</p>
            <p><span className="font-semibold">Subject Name:</span> {row?.subject?.subjectName || '-'}</p>
            <p><span className="font-semibold">Exam Type:</span> {examType}</p>
          </div>

          <table className="w-full border border-gray-400">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-400 px-3 py-2">Internal Marks</th>
                <th className="border border-gray-400 px-3 py-2">External Marks</th>
                <th className="border border-gray-400 px-3 py-2">Total Marks</th>
                <th className="border border-gray-400 px-3 py-2">Grade</th>
                <th className="border border-gray-400 px-3 py-2">Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-400 px-3 py-2 text-center">{internal.toFixed(2)}</td>
                <td className="border border-gray-400 px-3 py-2 text-center">{external.toFixed(2)}</td>
                <td className="border border-gray-400 px-3 py-2 text-center font-semibold">{total.toFixed(2)}</td>
                <td className="border border-gray-400 px-3 py-2 text-center">{grade}</td>
                <td className="border border-gray-400 px-3 py-2 text-center font-semibold">{result}</td>
              </tr>
            </tbody>
          </table>
        </main>

        <footer className="mt-20 flex justify-between text-sm">
          <div>
            <p className="font-medium">Exam Controller Signature</p>
            <div className="mt-10 border-t border-gray-500 w-56" />
          </div>
          <div className="text-right">
            <p className="font-medium">Date: {formatDate(new Date())}</p>
          </div>
        </footer>
      </div>

      <style>{`
        .report-page {
          width: 210mm;
          min-height: 297mm;
          padding: 12mm;
          box-sizing: border-box;
        }

        @media print {
          body {
            background: #fff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          @page {
            size: A4 portrait;
            margin: 0;
          }

          .report-page {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}
