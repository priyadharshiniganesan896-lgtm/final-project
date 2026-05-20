import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

const COLLEGE_NAME = 'GASCV';
const LOGO_SRC = '/ChatGPT Image Mar 3, 2026, 01_08_21 PM.png';

const gradeFromPercent = (percent) => {
  if (percent >= 90) return 'A+';
  if (percent >= 80) return 'A';
  if (percent >= 70) return 'B+';
  if (percent >= 60) return 'B';
  if (percent >= 50) return 'C';
  return 'F';
};

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-GB');
};

export default function StudentFullReportPrint() {
  const [searchParams] = useSearchParams();
  const registerNo = searchParams.get('registerNo') || '';
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [selectedRegisterNo, setSelectedRegisterNo] = useState(registerNo);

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

  const computedRows = useMemo(() => {
    return marks.map((item) => {
      const internal = item.total || 0;
      const external = item.external || 0;
      const total = internal + external;
      return {
        id: item._id,
        subjectCode: item.subject?.subjectCode || '-',
        subjectName: item.subject?.subjectName || '-',
        internal,
        external,
        total
      };
    });
  }, [marks]);

  const totalObtained = computedRows.reduce((sum, row) => sum + row.total, 0);
  const maxTotal = computedRows.length * 100;
  const percentage = maxTotal > 0 ? (totalObtained / maxTotal) * 100 : 0;
  const grade = gradeFromPercent(percentage);
  const result = percentage >= 50 ? 'Pass' : 'Fail';

  return (
    <div className="bg-gray-100 min-h-screen py-6">
      <div className="no-print fixed right-4 top-4 z-50 flex gap-3">
        <button onClick={() => window.history.back()} className="btn-secondary px-5 py-2">Back</button>
        <button onClick={() => window.print()} className="btn-primary px-5 py-2">Print</button>
      </div>

      <div className="no-print max-w-5xl mx-auto mb-4 bg-white rounded-lg p-4 shadow-sm">
        <select className="input-field max-w-md" value={selectedRegisterNo} onChange={(event) => setSelectedRegisterNo(event.target.value)}>
          {students.map((student) => (
            <option key={student._id} value={student.registerNo}>{student.registerNo} - {student.name}</option>
          ))}
        </select>
      </div>

      <div className="printable report-page bg-white mx-auto">
        <header className="border-b-2 border-gray-700 pb-4 mb-5">
          <div className="flex items-center justify-between">
            <img src={LOGO_SRC} alt="College Logo" className="w-16 h-16 object-contain" />
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold tracking-wide">{COLLEGE_NAME}</h1>
              <p className="text-sm text-gray-700">Student Full Report Card</p>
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
            <p><span className="font-semibold">Academic Year:</span> {selectedStudent?.academicYear || '-'}</p>
          </div>

          <table className="w-full border border-gray-400">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-400 px-3 py-2">Subject Code</th>
                <th className="border border-gray-400 px-3 py-2">Subject Name</th>
                <th className="border border-gray-400 px-3 py-2">Internal</th>
                <th className="border border-gray-400 px-3 py-2">External</th>
                <th className="border border-gray-400 px-3 py-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {computedRows.length === 0 && (
                <tr>
                  <td colSpan="5" className="border border-gray-400 px-3 py-4 text-center text-gray-500">No marks available</td>
                </tr>
              )}
              {computedRows.map((row) => (
                <tr key={row.id}>
                  <td className="border border-gray-400 px-3 py-2">{row.subjectCode}</td>
                  <td className="border border-gray-400 px-3 py-2">{row.subjectName}</td>
                  <td className="border border-gray-400 px-3 py-2 text-center">{row.internal.toFixed(2)}</td>
                  <td className="border border-gray-400 px-3 py-2 text-center">{row.external.toFixed(2)}</td>
                  <td className="border border-gray-400 px-3 py-2 text-center font-semibold">{row.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border border-gray-400 p-3 grid grid-cols-2 gap-3">
            <p><span className="font-semibold">Total Marks Obtained:</span> {totalObtained.toFixed(2)} / {maxTotal.toFixed(2)}</p>
            <p><span className="font-semibold">Percentage:</span> {percentage.toFixed(2)}%</p>
            <p><span className="font-semibold">Grade:</span> {grade}</p>
            <p><span className="font-semibold">Result:</span> {result}</p>
          </div>
        </main>

        <footer className="mt-20 flex justify-between text-sm">
          <div className="text-center">
            <p className="font-medium">Principal Signature</p>
            <div className="mt-10 border-t border-gray-500 w-56" />
          </div>
          <div className="text-center">
            <p className="font-medium">College Seal</p>
            <div className="mt-4 border border-dashed border-gray-500 rounded-full w-32 h-32 mx-auto" />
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
