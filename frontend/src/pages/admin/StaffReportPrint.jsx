import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const COLLEGE_NAME = 'GASCV';
const LOGO_SRC = '/ChatGPT Image Mar 3, 2026, 01_08_21 PM.png';

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-GB');
};

export default function StaffReportPrint() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const { data } = await api.get('/staff');
      setStaff(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load staff report');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const groupedStaff = staff.reduce((acc, member) => {
    const dept = member.department?.branch || member.facultyDepartment || 'Other';
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push(member);
    return acc;
  }, {});

  return (
    <div className="bg-gray-100 min-h-screen py-6">
      <div className="no-print fixed right-4 top-4 z-50 flex gap-3">
        <button onClick={() => window.history.back()} className="btn-secondary px-5 py-2">Back</button>
        <button onClick={() => window.print()} className="btn-primary px-5 py-2">Print</button>
      </div>

      <div className="printable report-page bg-white mx-auto">
        <header className="border-b-2 border-gray-700 pb-4 mb-6">
          <div className="flex items-center justify-between">
            <img src={LOGO_SRC} alt="College Logo" className="w-16 h-16 object-contain" />
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold tracking-wide">{COLLEGE_NAME}</h1>
              <p className="text-sm text-gray-700">Staff Report</p>
            </div>
            <div className="text-right text-xs text-gray-700">
              <p>Date of Printing</p>
              <p className="font-semibold">{new Date().toLocaleDateString('en-GB')}</p>
            </div>
          </div>
        </header>

        <main>
          <table className="w-full text-sm border border-gray-400 mb-8">
            <thead>
              <tr className="bg-gray-200">
                <th className="border border-gray-400 px-3 py-2 text-left">S.No</th>
                <th className="border border-gray-400 px-3 py-2 text-left">Staff ID</th>
                <th className="border border-gray-400 px-3 py-2 text-left">Name</th>
                <th className="border border-gray-400 px-3 py-2 text-left">Department</th>
                <th className="border border-gray-400 px-3 py-2 text-left">Designation</th>
                <th className="border border-gray-400 px-3 py-2 text-left">Role</th>
                <th className="border border-gray-400 px-3 py-2 text-left">Email</th>
                <th className="border border-gray-400 px-3 py-2 text-left">Phone</th>
                <th className="border border-gray-400 px-3 py-2 text-left">Date of Joining</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((member, index) => (
                <tr key={member._id}>
                  <td className="border border-gray-400 px-3 py-2">{index + 1}</td>
                  <td className="border border-gray-400 px-3 py-2">{member.userId || '-'}</td>
                  <td className="border border-gray-400 px-3 py-2">{member.name || '-'}</td>
                  <td className="border border-gray-400 px-3 py-2">
                    {member.role === 'librarian' ? 'Librarian' : member.department?.branch || member.facultyDepartment || '-'}
                  </td>
                  <td className="border border-gray-400 px-3 py-2">{member.designation || '-'}</td>
                  <td className="border border-gray-400 px-3 py-2">
                    {member.role === 'hod' ? 'HOD' : member.role === 'librarian' ? 'Librarian' : member.role || '-'}
                  </td>
                  <td className="border border-gray-400 px-3 py-2">{member.email || '-'}</td>
                  <td className="border border-gray-400 px-3 py-2">{member.phone || '-'}</td>
                  <td className="border border-gray-400 px-3 py-2">{formatDate(member.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="text-sm text-gray-700 mb-4">
            <p><strong>Total Staff:</strong> {staff.length}</p>
          </div>
        </main>

        <footer className="mt-24 flex justify-between text-sm">
          <div className="text-center">
            <p className="font-medium">Principal</p>
            <div className="mt-10 border-t border-gray-500 w-48" />
          </div>
          <div className="text-center">
            <p className="font-medium">Authorized Signature</p>
            <div className="mt-10 border-t border-gray-500 w-48" />
          </div>
        </footer>
      </div>

      <style>{`
        .report-page {
          width: 297mm;
          min-height: 210mm;
          padding: 10mm;
          box-sizing: border-box;
        }

        @media print {
          body {
            background: #fff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          @page {
            size: A4 landscape;
            margin: 0;
          }

          .report-page {
            width: 297mm;
            min-height: 210mm;
            margin: 0;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}
