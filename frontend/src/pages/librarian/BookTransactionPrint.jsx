import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

const COLLEGE_NAME = 'GASCV';
const LOGO_SRC = '/ChatGPT Image Mar 3, 2026, 01_08_21 PM.png';

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-GB');
};

const getFineAmount = (transaction) => {
  const start = new Date(transaction.takenDate || transaction.createdAt);
  const end = transaction.returnDate ? new Date(transaction.returnDate) : new Date();
  const diffDays = Math.max(0, Math.floor((end - start) / (1000 * 60 * 60 * 24)));
  const extraDays = Math.max(0, diffDays - 14);
  return extraDays * 2;
};

export default function BookTransactionPrint() {
  const [searchParams] = useSearchParams();
  const userTypeParam = searchParams.get('userType') || 'student';
  const userType = userTypeParam === 'staff' ? 'staff' : 'student';
  const [transactions, setTransactions] = useState([]);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchData();
  }, [userType]);

  const fetchData = async () => {
    try {
      const [{ data: txData }, { data: studentData }] = await Promise.all([
        api.get('/books/transactions', { params: { userType } }),
        api.get('/students', { params: { limit: 500 } })
      ]);
      setTransactions(txData || []);
      setStudents(studentData.students || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load transactions for printing');
    }
  };

  const rollNoMap = useMemo(() => {
    const map = new Map();
    students.forEach((student) => {
      map.set(student.registerNo, student.rollNo || student.registerNo);
    });
    return map;
  }, [students]);

  const filteredTransactions = useMemo(
    () => (transactions || []).filter((transaction) => transaction.borrowerType === userType),
    [transactions, userType]
  );

  return (
    <div className="bg-gray-100 min-h-screen py-6">
      <div className="no-print fixed right-4 top-4 z-50 flex gap-3">
        <button onClick={() => window.history.back()} className="btn-secondary px-5 py-2">Back</button>
        <button onClick={() => window.print()} className="btn-primary px-5 py-2">Print</button>
      </div>

      <div className="printable report-page bg-white mx-auto">
        <header className="border-b-2 border-gray-700 pb-4 mb-4">
          <div className="flex items-center justify-between">
            <img src={LOGO_SRC} alt="College Logo" className="w-16 h-16 object-contain" />
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold tracking-wide">{COLLEGE_NAME}</h1>
              <p className="text-sm text-gray-700">Book Transaction Report</p>
            </div>
            <div className="text-right text-xs text-gray-700">
              <p>Date of Printing</p>
              <p className="font-semibold">{new Date().toLocaleDateString('en-GB')}</p>
            </div>
          </div>
        </header>

        <main>
          <table className="w-full border border-gray-400 text-sm">
            <thead className="bg-gray-100">
              <tr>
                {userType === 'student' ? (
                  <>
                    <th className="border border-gray-400 px-2 py-2">Student Name</th>
                    <th className="border border-gray-400 px-2 py-2">Student Roll Number</th>
                  </>
                ) : (
                  <>
                    <th className="border border-gray-400 px-2 py-2">Staff Name</th>
                    <th className="border border-gray-400 px-2 py-2">Staff ID</th>
                  </>
                )}
                <th className="border border-gray-400 px-2 py-2">Book Title</th>
                <th className="border border-gray-400 px-2 py-2">Book ID</th>
                <th className="border border-gray-400 px-2 py-2">Issue Date</th>
                <th className="border border-gray-400 px-2 py-2">Return Date</th>
                <th className="border border-gray-400 px-2 py-2">Fine</th>
                <th className="border border-gray-400 px-2 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="8" className="border border-gray-400 px-4 py-6 text-center text-gray-500">
                    No transactions found.
                  </td>
                </tr>
              )}
              {filteredTransactions.map((transaction) => {
                const isReturned = ['returned', 'closed'].includes(transaction.status);
                const fine = getFineAmount(transaction);
                const studentName = transaction.borrowerName || transaction.borrower?.name || '-';
                const rollNo = rollNoMap.get(transaction.borrowerId || transaction.borrower?.registerNo) ||
                  (transaction.borrowerId || transaction.borrower?.registerNo || '-');
                const staffName = transaction.borrowerName || transaction.borrower?.name || '-';
                const staffId = transaction.borrowerId || transaction.borrower?.userId || '-';

                return (
                  <tr key={transaction._id}>
                    {userType === 'student' ? (
                      <>
                        <td className="border border-gray-400 px-2 py-2">{studentName}</td>
                        <td className="border border-gray-400 px-2 py-2">{rollNo}</td>
                      </>
                    ) : (
                      <>
                        <td className="border border-gray-400 px-2 py-2">{staffName}</td>
                        <td className="border border-gray-400 px-2 py-2">{staffId}</td>
                      </>
                    )}
                    <td className="border border-gray-400 px-2 py-2">{transaction.book?.name || '-'}</td>
                    <td className="border border-gray-400 px-2 py-2">{transaction.book?.bookId || '-'}</td>
                    <td className="border border-gray-400 px-2 py-2">{formatDate(transaction.takenDate || transaction.createdAt)}</td>
                    <td className="border border-gray-400 px-2 py-2">{formatDate(transaction.returnDate)}</td>
                    <td className="border border-gray-400 px-2 py-2">{fine > 0 ? `Rs. ${fine}` : '-'}</td>
                    <td className="border border-gray-400 px-2 py-2 font-semibold">{isReturned ? 'Returned' : 'Not Returned'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </main>

        <footer className="mt-16 flex justify-between text-sm">
          <div>
            <p className="font-medium">Prepared By</p>
            <div className="mt-8 border-t border-gray-500 w-44" />
          </div>
          <div className="text-right">
            <p className="font-medium">Librarian Signature</p>
            <div className="mt-8 border-t border-gray-500 w-44 ml-auto" />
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
