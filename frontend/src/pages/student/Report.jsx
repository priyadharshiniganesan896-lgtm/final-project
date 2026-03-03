import { useState, useEffect, useContext } from 'react';
import Layout from '../../components/Layout';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Printer } from 'lucide-react';

export default function Report() {
  const { user } = useContext(AuthContext);
  const [report, setReport] = useState([]);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const { data } = await api.get(`/marks/student/${user?.userId}`);
      console.log('Report data:', data);
      console.log('First item:', data[0]);
      console.log('Subject:', data[0]?.subject);
      setReport(data);
    } catch (error) {
      console.error('Report error:', error);
      toast.error('Failed to fetch report');
    }
  };

  const handlePrint = () => window.print();

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <h1 className="text-3xl font-bold">My Exam Report</h1>
          <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
            <Printer className="w-5 h-5" /> Print
          </button>
        </div>

        <div className="card">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">Subject Code</th>
                <th className="px-6 py-3 text-left">Subject Name</th>
                <th className="px-6 py-3 text-left">Internal</th>
                <th className="px-6 py-3 text-left">External</th>
                <th className="px-6 py-3 text-left">Total</th>
              </tr>
            </thead>
            <tbody>
              {report.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No marks available yet
                  </td>
                </tr>
              ) : (
                report.map((r, i) => (
                  <tr key={i} className="hover:bg-gray-50 border-b">
                    <td className="px-6 py-4">{r.subject?.subjectCode || '-'}</td>
                    <td className="px-6 py-4">{r.subject?.subjectName || '-'}</td>
                    <td className="px-6 py-4 font-semibold text-green-600">{r.total ? r.total.toFixed(2) : '0.00'}</td>
                    <td className="px-6 py-4 font-semibold text-blue-600">{r.external ? r.external.toFixed(2) : '0.00'}</td>
                    <td className="px-6 py-4 font-bold text-purple-600">{((r.total || 0) + (r.external || 0)).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
