import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { Printer, Mail, Phone, Calendar, MapPin, Droplet, BookOpen, GraduationCap, Clock, FileText } from 'lucide-react';
import HODAnnouncementsView from './HODAnnouncementsView';

const BACKEND_URL = 'http://localhost:5000';
const COLLEGE_NAME = 'GASCV';

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setProfile(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!profile) return;
    
    const student = profile?.studentData;
    const user = profile?.user;
    
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Student Profile - ${user?.name}</title>
        <style>
          @page { size: A4; margin: 12mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; line-height: 1.5; font-size: 11px; }
          
          .header { 
            text-align: center; 
            background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
            color: white;
            padding: 20px; 
            margin-bottom: 20px;
            border-radius: 8px;
          }
          .header h1 { font-size: 26px; font-weight: 700; margin-bottom: 5px; letter-spacing: 0.5px; }
          .header p { font-size: 13px; opacity: 0.95; }
          
          .section { margin-bottom: 18px; page-break-inside: avoid; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
          .section-title { 
            font-size: 14px; 
            font-weight: 700; 
            color: white;
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
            padding: 10px 15px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .section-content { padding: 12px; background: white; }
          
          .profile-header { 
            display: flex; 
            gap: 20px; 
            padding: 15px; 
            background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
            border-radius: 8px;
            margin-bottom: 15px;
          }
          .photo-box { 
            width: 120px; 
            height: 140px; 
            border: 3px solid #3b82f6;
            border-radius: 8px;
            overflow: hidden;
            background: white;
            flex-shrink: 0;
          }
          .photo-box img { width: 100%; height: 100%; object-fit: cover; }
          .photo-placeholder { 
            width: 100%; 
            height: 100%; 
            display: flex; 
            align-items: center; 
            justify-content: center;
            background: #dbeafe;
            color: #1e40af;
            font-size: 32px;
            font-weight: bold;
          }
          .profile-info h2 { font-size: 20px; font-weight: 700; color: #1e40af; margin-bottom: 5px; }
          .profile-info .register { font-size: 13px; color: #6b7280; margin-bottom: 10px; }
          .info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
          .info-item { padding: 6px 10px; background: #f9fafb; border-radius: 6px; }
          .info-item.alt { background: #f3f4f6; }
          .info-label { font-weight: 700; color: #374151; font-size: 10px; }
          .info-value { color: #1f2937; font-size: 11px; margin-top: 2px; }
          
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th { 
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            color: white;
            padding: 8px 10px; 
            text-align: left; 
            font-weight: 600;
            font-size: 10px;
            text-transform: uppercase;
            border: 1px solid #1d4ed8;
          }
          td { 
            border: 1px solid #e5e7eb; 
            padding: 7px 10px; 
            font-size: 10px;
            background: white;
          }
          tr:nth-child(even) td { background: #f9fafb; }
          
          .footer { 
            margin-top: 25px; 
            display: flex; 
            justify-content: space-between; 
            align-items: flex-end;
            padding-top: 20px; 
            border-top: 3px solid #3b82f6;
            page-break-inside: avoid;
          }
          .print-date { font-size: 10px; color: #6b7280; }
          .signature { text-align: center; width: 220px; }
          .signature-line { 
            border-top: 2px solid #374151; 
            padding-top: 8px; 
            font-size: 12px;
            font-weight: 600;
            color: #1f2937;
          }
          
          .no-data { 
            text-align: center;
            padding: 20px;
            color: #9ca3af;
            font-style: italic;
            background: #f9fafb;
            border-radius: 6px;
          }
          
          @media print { 
            body { padding: 0; font-size: 10px; }
            .header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .section-title { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .section { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🎓 GASCV</h1>
          <p>Student Profile Report - Complete Details</p>
        </div>
        
        <div class="section">
          <div class="section-content">
            <div class="profile-header">
              <div class="photo-box">
                ${user?.photo ? `<img src="http://localhost:5000/${user.photo}" alt="${user.name}" />` : `<div class="photo-placeholder">${user?.name?.charAt(0) || 'S'}</div>`}
              </div>
              <div class="profile-info">
                <h2>${user?.name || 'N/A'}</h2>
                <p class="register">Register No: <strong>${student?.registerNo || 'N/A'}</strong></p>
                <div class="info-grid">
                  <div class="info-item"><span class="info-label">Roll No:</span><div class="info-value">${student?.rollNo || 'N/A'}</div></div>
                  <div class="info-item alt"><span class="info-label">UMIS No:</span><div class="info-value">${student?.umisNo || 'N/A'}</div></div>
                  <div class="info-item"><span class="info-label">DOB:</span><div class="info-value">${student?.dob ? new Date(student.dob).toLocaleDateString('en-IN') : 'N/A'}</div></div>
                  <div class="info-item alt"><span class="info-label">Gender:</span><div class="info-value">${student?.gender || 'N/A'}</div></div>
                  <div class="info-item"><span class="info-label">Blood Group:</span><div class="info-value">${student?.bloodGroup || 'N/A'}</div></div>
                  <div class="info-item alt"><span class="info-label">Aadhaar:</span><div class="info-value">${student?.aadhaar || 'N/A'}</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">📚 Academic Information</div>
          <div class="section-content">
            <table>
              <thead><tr><th style="width:140px;">Course Type</th><th style="width:140px;">Course</th><th style="width:140px;">Branch</th><th>Year of Study</th></tr></thead>
              <tbody>
                <tr>
                  <td>${student?.courseType || '-'}</td>
                  <td>${student?.course || '-'}</td>
                  <td>${student?.branch || '-'}</td>
                  <td>${student?.yearOfStudy || '-'}</td>
                </tr>
              </tbody>
            </table>
            <table style="margin-top:10px;">
              <thead><tr><th style="width:140px;">Academic Year</th><th style="width:140px;">Date of Admission</th><th>Student Status</th></tr></thead>
              <tbody>
                <tr>
                  <td>${student?.academicYear || '-'}</td>
                  <td>${student?.dateOfAdmission ? new Date(student.dateOfAdmission).toLocaleDateString('en-IN') : '-'}</td>
                  <td>${student?.studentStatus || '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">📞 Contact Information</div>
          <div class="section-content">
            <table>
              <thead><tr><th style="width:140px;">Student Mobile</th><th style="width:140px;">Parent Mobile</th><th>Email</th></tr></thead>
              <tbody>
                <tr>
                  <td>${student?.studentMobile || '-'}</td>
                  <td>${student?.parentMobile || '-'}</td>
                  <td>${user?.email || '-'}</td>
                </tr>
              </tbody>
            </table>
            ${student?.communicationAddress?.address ? `
            <div style="margin-top:10px; padding:8px; background:#f9fafb; border-radius:6px;">
              <span class="info-label">📍 Address:</span>
              <div style="margin-top:4px; color:#1f2937;">${student.communicationAddress.address}${student.communicationAddress.taluk ? ', ' + student.communicationAddress.taluk : ''}${student.communicationAddress.district ? ', ' + student.communicationAddress.district : ''}${student.communicationAddress.state ? ', ' + student.communicationAddress.state : ''}${student.communicationAddress.pincode ? ' - ' + student.communicationAddress.pincode : ''}</div>
            </div>` : '<div class="no-data">📭 No address data</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">👨‍👩‍👧 Parent / Guardian Information</div>
          <div class="section-content">
            <table>
              <thead><tr><th style="width:140px;">Father Name</th><th style="width:140px;">Father Occupation</th><th>Mother Name</th><th>Mother Occupation</th></tr></thead>
              <tbody>
                <tr>
                  <td>${student?.fatherName || '-'}</td>
                  <td>${student?.fatherOccupation || '-'}</td>
                  <td>${student?.motherName || '-'}</td>
                  <td>${student?.motherOccupation || '-'}</td>
                </tr>
              </tbody>
            </table>
            <table style="margin-top:10px;">
              <thead><tr><th style="width:140px;">Annual Income</th><th>Guardian</th></tr></thead>
              <tbody>
                <tr>
                  <td>${student?.annualIncome || '-'}</td>
                  <td>${student?.guardian || '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <div class="footer">
          <div class="print-date">
            <p>Print Date: <strong>${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></p>
            <p style="margin-top:4px;">Time: <strong>${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</strong></p>
          </div>
          <div class="signature">
            <div class="signature-line">Authorized Signature</div>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 300);
    } else {
      alert('Please allow popups to print the profile');
    }
  };

  const student = profile?.studentData;
  const user = profile?.user;

  const statCards = [
    { icon: GraduationCap, label: 'Course Type', value: student?.courseType || 'N/A', color: 'from-emerald-500 to-teal-600' },
    { icon: Clock, label: 'Year of Study', value: student?.yearOfStudy || 'N/A', color: 'from-amber-500 to-orange-600' },
    { icon: BookOpen, label: 'Academic Year', value: student?.academicYear || 'N/A', color: 'from-violet-500 to-purple-600' },
  ];

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 printable screen-only">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="text-3xl font-bold text-gray-800">Student Dashboard</h1>
          {profile && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => navigate(`/student/reports/subject?registerNo=${profile.registerNo}`)} className="btn-secondary flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Subject Report
              </button>
              <button onClick={() => navigate(`/student/reports/full?registerNo=${profile.registerNo}`)} className="btn-secondary flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Full Report
              </button>
              <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
                <Printer className="w-4 h-4" />
                Print Profile
              </button>
            </div>
          )}
        </div>

        {profile && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              {statCards.map((card, index) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="card"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm">{card.label}</p>
                        <p className="text-2xl font-bold mt-1 text-gray-800">{card.value}</p>
                      </div>
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${card.color} flex items-center justify-center shadow-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card bg-gradient-to-br from-slate-50 to-blue-50"
            >
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-shrink-0 flex flex-col items-center">
                  {user?.photo ? (
                    <img 
                      src={`http://localhost:5000/${user.photo}`} 
                      alt={user.name} 
                      className="w-40 h-40 rounded-2xl object-cover border-4 border-white shadow-xl" 
                    />
                  ) : (
                    <div className="w-40 h-40 rounded-2xl bg-blue-500 flex items-center justify-center text-5xl font-bold text-white shadow-xl">
                      {getInitials(user?.name)}
                    </div>
                  )}
                  <h3 className="mt-4 text-xl font-bold text-gray-800 text-center">{user?.name}</h3>
                  <p className="text-gray-500">{user?.userId}</p>
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">Personal Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3 p-3 bg-white rounded-xl shadow-sm">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Email</p>
                        <p className="font-medium text-gray-800 text-sm">{user?.email || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-white rounded-xl shadow-sm">
                      <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                        <Phone className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Phone</p>
                        <p className="font-medium text-gray-800">{profile.studentData?.studentMobile || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-white rounded-xl shadow-sm">
                      <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Date of Birth</p>
                        <p className="font-medium text-gray-800">
                          {profile.studentData?.dob ? new Date(profile.studentData.dob).toLocaleDateString('en-IN') : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-white rounded-xl shadow-sm">
                      <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                        <Droplet className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Blood Group</p>
                        <p className="font-medium text-gray-800">{profile.studentData?.bloodGroup || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                  
                  {profile.studentData?.communicationAddress?.address && (
                    <div className="flex items-start gap-3 p-3 bg-white rounded-xl shadow-sm mt-4">
                      <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Address</p>
                        <p className="font-medium text-gray-800">{profile.studentData.communicationAddress.address}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <HODAnnouncementsView limit={5} showFilter={false} />
            </motion.div>
          </>
        )}
      </div>
    </Layout>
  );
}
