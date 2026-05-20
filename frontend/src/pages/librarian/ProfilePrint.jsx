import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';

const COLLEGE_NAME = 'GASCV';
const LOGO_SRC = '/ChatGPT Image Mar 3, 2026, 01_08_21 PM.png';

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-GB');
};

export default function LibrarianProfilePrint() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setProfile(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load profile');
    }
  };

  if (!profile) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="bg-gray-100 min-h-screen py-6">
      <div className="no-print fixed right-4 top-4 z-50 flex gap-3">
        <button onClick={() => navigate('/librarian/profile')} className="btn-secondary px-5 py-2">Back</button>
        <button onClick={() => window.print()} className="btn-primary px-5 py-2">Print</button>
      </div>

      <div className="printable report-page bg-white mx-auto">
        <header className="border-b-2 border-gray-700 pb-4 mb-6">
          <div className="flex items-center justify-between">
            <img src={LOGO_SRC} alt="College Logo" className="w-16 h-16 object-contain" />
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold tracking-wide">{COLLEGE_NAME}</h1>
              <p className="text-sm text-gray-700">Librarian Profile Report</p>
            </div>
            <div className="text-right text-xs text-gray-700">
              <p>Date of Printing</p>
              <p className="font-semibold">{new Date().toLocaleDateString('en-GB')}</p>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-3 gap-8">
          <section className="col-span-2">
            <table className="w-full text-sm border border-gray-400">
              <tbody>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold w-48">Name</td><td className="border border-gray-400 px-3 py-2">{profile.name || '-'}</td></tr>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold">User ID</td><td className="border border-gray-400 px-3 py-2">{profile.userId || '-'}</td></tr>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold">Role</td><td className="border border-gray-400 px-3 py-2">Librarian</td></tr>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold">Designation</td><td className="border border-gray-400 px-3 py-2">{profile.designation || 'Librarian'}</td></tr>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold">Email</td><td className="border border-gray-400 px-3 py-2">{profile.email || '-'}</td></tr>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold">Phone Number</td><td className="border border-gray-400 px-3 py-2">{profile.phone || '-'}</td></tr>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold">Date of Birth</td><td className="border border-gray-400 px-3 py-2">{formatDate(profile.dob)}</td></tr>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold">Date of Joining</td><td className="border border-gray-400 px-3 py-2">{formatDate(profile.createdAt)}</td></tr>
                <tr><td className="border border-gray-400 px-3 py-2 font-semibold">Address</td><td className="border border-gray-400 px-3 py-2">{profile.residentialAddress || profile.address || '-'}</td></tr>
              </tbody>
            </table>
          </section>

          <section>
            <div className="border border-gray-400 p-3 h-full">
              <p className="text-sm font-semibold mb-3">Profile Photo</p>
              <div className="border border-dashed border-gray-400 h-60 flex items-center justify-center overflow-hidden">
                {profile.photo ? (
                  <img src={`http://localhost:5000/${profile.photo}`} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-gray-500 text-sm">No Photo</span>
                )}
              </div>
            </div>
          </section>
        </main>

        <footer className="mt-24 flex justify-end text-sm">
          <div className="text-center">
            <p className="font-medium">Authorized Signature</p>
            <div className="mt-10 border-t border-gray-500 w-56" />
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

