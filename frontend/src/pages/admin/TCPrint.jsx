import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft, ChevronLeft, ChevronRight, Printer } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

const getUploadImageUrl = (value) => {
  if (!value) return null;
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  const clean = value.replace(/\\/g, '/').replace(/^\/+/, '');
  const path = clean.startsWith('uploads/') ? clean : `uploads/${clean}`;
  return `${BACKEND_URL}/${path}`;
};

const formatDateDDMMYYYY = (value) => {
  if (!value) return '-';
  const text = String(value);
  let date;
  if (text.includes('T')) {
    date = new Date(text.split('T')[0]);
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    date = new Date(text);
  } else {
    date = new Date(text);
  }
  if (Number.isNaN(date.getTime())) return text;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

export default function TCPrint() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tc, setTC] = useState(null);
  const [allTcIds, setAllTcIds] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  useEffect(() => {
    fetchTC();
    fetchAllTcIds();
  }, [id]);

  const fetchTC = async () => {
    try {
      const { data } = await api.get(`/tc/${id}`);
      setTC(data);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to fetch TC');
    }
  };

  const fetchAllTcIds = async () => {
    try {
      const { data } = await api.get('/tc');
      const ids = data.map(tc => tc._id);
      setAllTcIds(ids);
      setCurrentIndex(ids.indexOf(id));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) navigate(`/admin/tc/print/${allTcIds[currentIndex - 1]}`);
  };

  const goToNext = () => {
    if (currentIndex < allTcIds.length - 1) navigate(`/admin/tc/print/${allTcIds[currentIndex + 1]}`);
  };

  if (!tc) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <>
      <div className="no-print fixed top-4 left-4 right-4 z-50 flex justify-between items-center bg-white/90 backdrop-blur-sm p-3 rounded-xl shadow-xl">
        <div className="flex gap-2">
          <button
            onClick={goToPrevious}
            disabled={currentIndex <= 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              currentIndex <= 0 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
            }`}
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <button
            onClick={goToNext}
            disabled={currentIndex >= allTcIds.length - 1}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              currentIndex >= allTcIds.length - 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
            }`}
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/admin/tc/issued')}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium shadow-md transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium shadow-md transition-all"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>
      </div>

      <div className="page-container">
        <div className="tc-document printable">
          <div className="tc-border-outer">
            <div className="tc-border-inner">
              <div className="tc-header">
                <div className="header-content">
                  <div className="logo-section">
                    {getUploadImageUrl(tc.collegeLogo) ? (
                      <img src={getUploadImageUrl(tc.collegeLogo)} alt="College Logo" className="college-logo" />
                    ) : (
                      <div className="logo-placeholder">GASC</div>
                    )}
                  </div>
                  <div className="college-details">
                    <h1 className="college-name">GOVERNMENT ARTS & SCIENCE COLLEGE</h1>
                    <p className="college-address">Veerapandi, Theni - 625 534</p>
                    <p className="affiliation-text">(Affiliated to Madurai Kamaraj University)</p>
                  </div>
                  <div className="photo-section">
                    {getUploadImageUrl(tc.student?.photo) ? (
                      <img src={getUploadImageUrl(tc.student?.photo)} alt="Student" className="student-photo" />
                    ) : (
                      <div className="photo-placeholder">
                        <span>Photo</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="tc-title-section">
                  <h2 className="tc-title">TRANSFER CERTIFICATE</h2>
                </div>
              </div>

              <div className="tc-meta-info">
                <span><strong>Date:</strong> {formatDateDDMMYYYY(tc.tcDate || tc.issuedDate || tc.createdAt)}</span>
                <span className="tc-number"><strong>TC No:</strong> {tc.tcId}</span>
              </div>

              <div className="tc-content">
                <table className="tc-details-table">
                  <tbody>
                    <tr>
                      <td className="sl-no">1</td>
                      <td className="field-name">
                        <span className="eng-field">Name of the Student</span>
                        <span className="tamil-field-label">மாணவரின் பெயர்</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value"><strong>{tc.studentName}</strong>
                        <span className="tamil-value">{tc.studentNameTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">2</td>
                      <td className="field-name">
                        <span className="eng-field">Gender</span>
                        <span className="tamil-field-label">இனம்</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{tc.sex}
                        <span className="tamil-value">{tc.sexTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">3</td>
                      <td className="field-name">
                        <span className="eng-field">Date of Birth</span>
                        <span className="tamil-field-label">பிறந்த தேதி</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">
                        {formatDateDDMMYYYY(tc.dateOfBirth || tc.dob)}
                        <span className="dob-text">{tc.dateOfBirthWords}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">4</td>
                      <td className="field-name">
                        <span className="eng-field">Name of the Parent/Guardian</span>
                        <span className="tamil-field-label">பெற்றோர்/பாதுகாவலர் பெயர்</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{tc.fatherName}
                        <span className="tamil-value">{tc.fatherNameTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">5</td>
                      <td className="field-name">
                        <span className="eng-field">Nationality, Religion & Community</span>
                        <span className="tamil-field-label">தேசியம், மதம் & சமூகம்</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{tc.nationality}, {tc.religion}, {tc.community}
                        <span className="tamil-value">{tc.nationalityTamil}, {tc.religionTamil}, {tc.communityTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">6</td>
                      <td className="field-name">
                        <span className="eng-field">Course Admitted</span>
                        <span className="tamil-field-label">சேர்க்கப்பட்ட படிப்பு</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{tc.courseOffered}
                        <span className="tamil-value">{tc.courseOfferedTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">7</td>
                      <td className="field-name">
                        <span className="eng-field">Date of Admission</span>
                        <span className="tamil-field-label">சேர்க்கை தேதி</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{formatDateDDMMYYYY(tc.dateOfAdmission)}</td>
                    </tr>
                    <tr>
                      <td className="sl-no">8</td>
                      <td className="field-name">
                        <span className="eng-field">Class at the Time of Leaving</span>
                        <span className="tamil-field-label">வெளியேறும் போதுள்ள வகுப்பு</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{tc.classAtLeaving}
                        <span className="tamil-value">{tc.classAtLeavingTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">9</td>
                      <td className="field-name">
                        <span className="eng-field">Qualified for Promotion</span>
                        <span className="tamil-field-label">மேம்படுத்தததற்கு தகுதி</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">Refer Mark Sheet</td>
                    </tr>
                    <tr>
                      <td className="sl-no">10</td>
                      <td className="field-name">
                        <span className="eng-field">Character & Conduct</span>
                        <span className="tamil-field-label">தன்மை & ஒழுங்கு</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{tc.conduct}
                        <span className="tamil-value">{tc.conductTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">11</td>
                      <td className="field-name">
                        <span className="eng-field">Period of Study</span>
                        <span className="tamil-field-label">படிப்பு காலம்</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">
                        {tc.dateOfAdmission ? new Date(tc.dateOfAdmission).getFullYear() : '____'} – {tc.dateLeftCollege || tc.dateOfLeaving ? new Date(tc.dateLeftCollege || tc.dateOfLeaving).getFullYear() : '____'}
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">12</td>
                      <td className="field-name">
                        <span className="eng-field">Medium of Instruction</span>
                        <span className="tamil-field-label">வழி கற்பித்தல்</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{tc.mediumOfInstruction}
                        <span className="tamil-value">{tc.mediumOfInstructionTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">13</td>
                      <td className="field-name">
                        <span className="eng-field">Fees Paid</span>
                        <span className="tamil-field-label">செலுத்தப்பட்ட கட்டணம்</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{tc.feesPaid}
                        <span className="tamil-value">{tc.feesPaidTamil}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sl-no">14</td>
                      <td className="field-name">
                        <span className="eng-field">Last Date of Attendance</span>
                        <span className="tamil-field-label">கடைசி வருகை தேதி</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{formatDateDDMMYYYY(tc.dateLeftCollege || tc.dateOfLeaving)}</td>
                    </tr>
                    <tr>
                      <td className="sl-no">15</td>
                      <td className="field-name">
                        <span className="eng-field">UMIS Number</span>
                        <span className="tamil-field-label">UMIS எண்</span>
                      </td>
                      <td className="separator">:</td>
                      <td className="field-value">{String(tc.umisNo || '').replace(/\D/g, '').slice(0, 10)}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="tc-footer-section">
                  <div className="signature-block student-left">
                    <div className="sig-line">
                    </div>
                    <p className="sig-label">Student Signature</p>
                  </div>
                  <div className="signature-block principal-right">
                    <div className="sig-line">
                    </div>
                    <p className="sig-label">Principal Signature</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%); min-height: 100vh; }
        
        .page-container {
          display: flex;
          justify-content: center;
          padding: 30px 20px;
          min-height: 100vh;
        }
        
        .tc-document {
          width: 210mm;
          min-height: 297mm;
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4);
        }
        
        .tc-border-outer {
          margin: 6mm;
          border: 3px solid #1e3a8a;
          border-radius: 6px;
          height: calc(100% - 12mm);
          box-shadow: inset 0 0 20px rgba(30, 58, 138, 0.1);
        }
        
        .tc-border-inner {
          margin: 4px;
          border: 1px solid #3b82f6;
          height: calc(100% - 8px);
          padding: 8mm 10mm;
          display: flex;
          flex-direction: column;
          position: relative;
        }
        
        .tc-header {
          text-align: center;
          padding-bottom: 12px;
          border-bottom: 3px solid #1e3a8a;
          margin-bottom: 15px;
        }
        
        .header-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 18px;
          padding: 10px;
          background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }
        
        .logo-section {
          width: 90px;
          height: 90px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .college-logo {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 50%;
          border: 2px solid #e2e8f0;
          padding: 4px;
        }
        
        .logo-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #1e40af, #3b82f6);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 18px;
          border-radius: 50%;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .college-details {
          flex: 1;
          text-align: center;
        }
        
        .college-name {
          font-size: 22px;
          font-weight: 900;
          color: #1e3a8a;
          letter-spacing: 1px;
          margin-bottom: 6px;
          text-transform: uppercase;
        }
        
        .college-address {
          font-size: 14px;
          color: #374151;
          font-weight: 600;
          margin-bottom: 4px;
        }
        
        .affiliation-text {
          font-size: 11px;
          color: #6b7280;
          font-style: italic;
          font-weight: 500;
        }
        
        .photo-section {
          width: 85px;
          height: 100px;
          flex-shrink: 0;
          border: 3px solid #94a3b8;
          border-radius: 6px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f9fafb;
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .student-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .photo-placeholder {
          text-align: center;
          color: #9ca3af;
          font-size: 9px;
          font-weight: 600;
        }
        
        .tc-title-section {
          margin-top: 12px;
          margin-bottom: 8px;
        }
        
        .tc-title {
          font-size: 20px;
          font-weight: 800;
          color: #1e3a8a;
          letter-spacing: 3px;
          border: 3px solid #1e3a8a;
          display: inline-block;
          padding: 8px 40px;
          border-radius: 6px;
          background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .tc-meta-info {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          padding: 10px 15px;
          border-bottom: 2px solid #1e3a8a;
          margin-bottom: 15px;
          background: #f8fafc;
          border-radius: 4px;
          color: #374151;
          font-weight: 500;
        }
        
        .tc-number {
          font-weight: 700;
          color: #1e3a8a;
        }
        
        .tc-content {
          flex: 1;
          padding: 10px;
        }
        
        .tc-details-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        
        .tc-details-table tr {
          border-bottom: 1px solid #e2e8f0;
        }
        
        .tc-details-table tr:nth-child(odd) {
          background: #f8fafc;
        }
        
        .tc-details-table tr:last-child {
          border-bottom: none;
        }
        
        .tc-details-table tr:hover {
          background: #f1f5f9;
        }
        
        .tc-details-table td {
          padding: 10px 8px;
          vertical-align: middle;
        }
        
        .sl-no {
          width: 30px;
          font-weight: 700;
          color: #1e3a8a;
          text-align: center;
          background: #e0e7ff;
          border-radius: 4px;
        }
        
        .field-name {
          width: 38%;
          color: #374151;
          font-weight: 600;
        }
        
        .eng-field {
          display: block;
        }
        
        .tamil-field-label {
          display: block;
          font-size: 10px;
          color: #64748b;
          font-family: 'Nirmala UI', 'Latha', 'Tahoma', sans-serif;
          font-weight: 500;
          margin-top: 1px;
        }
        
        .separator {
          width: 15px;
          text-align: center;
          font-weight: 700;
          color: #1e3a8a;
        }
        
        .field-value {
          font-weight: 600;
          color: #111827;
          width: 38%;
        }
        
        .tamil-value {
          display: block;
          font-size: 11px;
          color: #64748b;
          font-family: 'Nirmala UI', 'Latha', 'Tahoma', sans-serif;
          font-weight: 500;
          margin-top: 2px;
          padding-left: 0;
          border-left: none;
        }
        
        .dob-text {
          font-size: 10px;
          color: #6b7280;
          margin-left: 6px;
          font-weight: 500;
        }
        
        .tc-footer-section {
          position: relative;
          padding-top: 12mm;
          padding-left: 5mm;
          padding-right: 5mm;
          padding-bottom: 8mm;
          min-height: 50mm;
          margin-top: auto;
        }
        
        .signature-block {
          text-align: center;
        }
        
        .student-left {
          position: absolute;
          left: 5mm;
          bottom: 0;
        }
        
        .principal-right {
          position: absolute;
          right: 5mm;
          bottom: 20mm;
          width: 180px;
        }
        
        .sig-line {
          margin-bottom: 6px;
        }
        
        .sig-label {
          font-weight: 700;
          font-size: 13px;
          color: #111827;
          margin-bottom: 4px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        @media print {
          @page {
            size: A4 portrait;
            margin: 3mm;
          }
          
          html, body {
            width: 210mm;
            height: 297mm;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          
          body {
            font-size: 10px !important;
          }
          
          .no-print { display: none !important; }
          
          .page-container {
            padding: 0 !important;
            margin: 0 !important;
            display: block !important;
          }
          
          .tc-document {
            width: 200mm !important;
            min-height: 287mm !important;
            margin: 0 auto !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            page-break-after: always;
          }
          
          .tc-border-outer {
            margin: 2mm !important;
            border: 2px solid #1e3a8a !important;
          }
          
          .tc-border-inner {
            padding: 3mm 4mm !important;
            position: relative !important;
          }
          
          .header-content {
            margin-bottom: 8px !important;
            padding: 5px !important;
            gap: 10px !important;
          }
          
          .logo-section {
            width: 60px !important;
            height: 60px !important;
          }
          
          .photo-section {
            width: 55px !important;
            height: 65px !important;
          }
          
          .college-name {
            font-size: 16px !important;
          }
          
          .college-address {
            font-size: 11px !important;
          }
          
          .affiliation-text {
            font-size: 9px !important;
          }
          
          .tc-title {
            font-size: 14px !important;
            padding: 4px 20px !important;
          }
          
          .tc-meta-info {
            padding: 5px 10px !important;
            margin-bottom: 8px !important;
            font-size: 10px !important;
          }
          
          .tc-content {
            padding: 2px !important;
            flex: 1 !important;
          }
          
          .tc-footer-section {
            padding-top: 8mm !important;
            padding-left: 5mm !important;
            padding-right: 5mm !important;
          }
          
          .tc-details-table {
            font-size: 9px !important;
          }
          
          .tc-details-table td {
            padding: 3px 2px !important;
          }
          
          .sl-no {
            width: 20px !important;
            font-size: 9px !important;
            padding: 2px !important;
          }
          
          .field-name {
            width: 35% !important;
            font-size: 9px !important;
          }
          
          .eng-field {
            font-size: 9px !important;
          }
          
          .tamil-field-label {
            font-size: 8px !important;
          }
          
          .field-value {
            font-size: 9px !important;
            width: 42% !important;
          }
          
          .tamil-value {
            font-size: 8px !important;
          }
          
          .dob-text {
            font-size: 8px !important;
          }
          
          .separator {
            width: 10px !important;
          }
          
          .tc-footer-section {
            padding-top: 5mm !important;
            padding-left: 4mm !important;
            padding-right: 4mm !important;
            padding-bottom: 5mm !important;
            min-height: 35mm !important;
            position: relative !important;
          }
          
          .signature-block {
            width: 140px !important;
          }
          
          .student-left {
            position: absolute !important;
            left: 4mm !important;
            bottom: 0 !important;
          }
          
          .principal-right {
            position: absolute !important;
            right: 4mm !important;
            bottom: 12mm !important;
            width: 140px !important;
          }
          
          .sig-line {
          }
          
          .sig-label {
            font-size: 10px !important;
          }
        }
      `}</style>
    </>
  );
}
