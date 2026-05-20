import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { 
  User, Mail, Phone, Building2, Calendar, Briefcase, Award, 
  BookOpen, GraduationCap, Globe, FileText, Users, TrendingUp,
  Printer, Edit3, Clock, MapPin, Star, Book, Presentation,
  PenTool, Plane, ClipboardList, Microscope, Library, Trophy,
  Landmark, Bookmark
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalExperience: 0,
    qualifications: 0,
    publications: 0,
    seminars: 0,
    projects: 0,
    researchGuidance: 0
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      const user = response.data.user || response.data || response.data.data;

      const profileData = {
        personalDetails: {
          name: user.name || '',
          designation: user.designation || '',
          department: user.facultyDepartment || user.department?.branch || '',
          phone: user.phone || '',
          email: user.email || '',
          dob: user.dob || '',
          dateOfJoining: user.dateOfJoining || '',
          experienceOtherCollege: user.experienceOtherCollege || 0,
          experienceThisCollege: user.experienceInThisCollege || 0,
          residentialAddress: user.residentialAddress || user.address || '',
          photo: user.photo || ''
        },
        qualifications: user.qualifications || [],
        teachingExperiences: user.teachingExperiences || [],
        positionsInCollege: user.positionsHeldInCollege || [],
        positionsOutside: user.positionsHeldOutside || [],
        specializations: (user.areaOfSpecialization || []).map(s => ({ specialization: s.specialization || s })),
        researchGuidance: user.researchGuidance || null,
        programmesAttended: user.orientationProgrammes || [],
        booksPublished: user.booksPublications || [],
        seminarsConferences: user.seminarsConferences || [],
        journalArticles: user.journalArticles || [],
        projects: user.projectsUndertaken || [],
        boardOfStudies: user.boardOfStudies || [],
        countriesVisited: user.academicVisits || []
      };

      setProfile(profileData);

      // Calculate stats
      setStats({
        totalExperience: (parseInt(user.experienceOtherCollege) || 0) + (parseInt(user.experienceInThisCollege) || 0),
        qualifications: (user.qualifications || []).length,
        publications: (user.journalArticles || []).length + (user.booksPublications || []).length,
        seminars: (user.seminarsConferences || []).length,
        projects: (user.projectsUndertaken || []).length,
        researchGuidance: (parseInt(user.researchGuidance?.phdGuided) || 0) + (parseInt(user.researchGuidance?.mphilGuided) || 0)
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!profile) {
      toast.error('Profile data not loaded yet');
      return;
    }

    console.log('Dashboard Print - Profile Data:', profile);
    console.log('Qualifications:', profile.qualifications);
    console.log('Teaching Experiences:', profile.teachingExperiences);
    console.log('Positions In College:', profile.positionsInCollege);
    console.log('Positions Outside:', profile.positionsOutside);
    console.log('Specializations:', profile.specializations);
    console.log('Research Guidance:', profile.researchGuidance);
    console.log('Programmes Attended:', profile.programmesAttended);
    console.log('Books Published:', profile.booksPublished);
    console.log('Seminars Conferences:', profile.seminarsConferences);
    console.log('Journal Articles:', profile.journalArticles);
    console.log('Projects:', profile.projects);
    console.log('Board of Studies:', profile.boardOfStudies);
    console.log('Countries Visited:', profile.countriesVisited);
    
    const pd = profile.personalDetails;
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Faculty Profile - ${pd.name}</title>
        <style>
          @page { size: A4; margin: 12mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; line-height: 1.5; font-size: 11px; }
          
          .header { 
            text-align: center; 
            background: linear-gradient(135deg, #0c4a6e 0%, #0369a1 100%);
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
            background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
            padding: 10px 15px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .section-content { padding: 12px; background: white; }
          
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
          .info-item { display: flex; gap: 6px; padding: 6px 10px; background: #f9fafb; border-radius: 6px; }
          .info-item:nth-child(even) { background: #f3f4f6; }
          .info-label { font-weight: 700; min-width: 130px; color: #374151; }
          .info-value { color: #1f2937; }
          
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th { 
            background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
            color: white;
            padding: 8px 10px; 
            text-align: left; 
            font-weight: 600;
            font-size: 10px;
            text-transform: uppercase;
            border: 1px solid #0369a1;
          }
          td { 
            border: 1px solid #e5e7eb; 
            padding: 7px 10px; 
            font-size: 10px;
            background: white;
          }
          tr:nth-child(even) td { background: #f9fafb; }
          
          .specialization-list { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px; }
          .specialization-item { 
            background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 10px;
            font-weight: 600;
            color: #1e40af;
            border: 1px solid #93c5fd;
          }
          
          .no-data { 
            text-align: center;
            padding: 25px;
            color: #9ca3af;
            font-style: italic;
            background: #f9fafb;
            border-radius: 6px;
          }
          
          .footer { 
            margin-top: 25px; 
            display: flex; 
            justify-content: space-between; 
            padding-top: 20px; 
            border-top: 3px solid #0ea5e9;
            page-break-inside: avoid;
          }
          .signature { text-align: center; width: 200px; }
          .signature-line { 
            border-top: 2px solid #374151; 
            margin-top: 50px; 
            padding-top: 8px; 
            font-size: 12px;
            font-weight: 600;
            color: #1f2937;
          }
          
          .research-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
          .research-item { 
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            padding: 10px;
            border-radius: 6px;
            border: 1px solid #f59e0b;
          }
          .research-label { font-size: 9px; color: #92400e; font-weight: 600; text-transform: uppercase; }
          .research-value { font-size: 16px; font-weight: 700; color: #78350f; margin-top: 2px; }
          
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
          <h1>📚 GASCV</h1>
          <p>Faculty Profile Report - Complete Academic Details</p>
        </div>
        
        <div class="section">
          <div class="section-title">1. Personal Details</div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item"><span class="info-label">👤 Name:</span><span class="info-value">${pd.name || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">💼 Designation:</span><span class="info-value">${pd.designation || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">🏛️ Department:</span><span class="info-value">${pd.department || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">📧 Email:</span><span class="info-value">${pd.email || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">📱 Phone:</span><span class="info-value">${pd.phone || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">🎂 DOB:</span><span class="info-value">${pd.dob ? new Date(pd.dob).toLocaleDateString('en-IN') : 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">📊 Exp. (Other):</span><span class="info-value">${pd.experienceOtherCollege || 0} yrs</span></div>
              <div class="info-item"><span class="info-label">📈 Exp. (This):</span><span class="info-value">${pd.experienceThisCollege || 0} yrs</span></div>
              <div class="info-item" style="grid-column: span 2;"><span class="info-label">📍 Address:</span><span class="info-value">${pd.residentialAddress || 'N/A'}</span></div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">2. Qualification</div>
          <div class="section-content">
            ${profile.qualifications && profile.qualifications.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Degree</th><th>Discipline</th><th>Institution</th><th style="width:60px;">Year</th></tr></thead>
              <tbody>${profile.qualifications.map((q, i) => `<tr><td>${i+1}</td><td>${q.degree || ''}</td><td>${q.discipline || ''}</td><td>${q.institution || ''}</td><td>${q.year || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">3. Teaching Experience</div>
          <div class="section-content">
            ${profile.teachingExperiences && profile.teachingExperiences.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Level</th><th>Years</th><th>From - To</th></tr></thead>
              <tbody>${profile.teachingExperiences.map((t, i) => `<tr><td>${i+1}</td><td>${t.level || ''}</td><td>${t.years || ''}</td><td>${t.fromTo || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">4. Position Held in This College</div>
          <div class="section-content">
            ${profile.positionsInCollege && profile.positionsInCollege.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name Of Position</th><th>Duration</th></tr></thead>
              <tbody>${profile.positionsInCollege.map((p, i) => `<tr><td>${i+1}</td><td>${p.positionName || ''}</td><td>${p.duration || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">5. Position Held Outside</div>
          <div class="section-content">
            ${profile.positionsOutside && profile.positionsOutside.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name Of Institution</th><th>Name Of Position</th><th>Duration</th></tr></thead>
              <tbody>${profile.positionsOutside.map((p, i) => `<tr><td>${i+1}</td><td>${p.institutionName || ''}</td><td>${p.positionName || ''}</td><td>${p.duration || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">6. Area Of Specialization</div>
          <div class="section-content">
            ${profile.specializations && profile.specializations.length > 0 ? `
            <div class="specialization-list">${profile.specializations.map((s, i) => `<span class="specialization-item">${i+1}. ${s.specialization || s}</span>`).join('')}</div>
            ` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">7. Research Guidance</div>
          <div class="section-content">
            <div class="research-grid">
              <div class="research-item">
                <div class="research-label">Recognized Year</div>
                <div class="research-value">${profile.researchGuidance?.recognizedYear || 'N/A'}</div>
              </div>
              <div class="research-item">
                <div class="research-label">M.Phil. Guided</div>
                <div class="research-value">${profile.researchGuidance?.mphilGuided || 0}</div>
              </div>
              <div class="research-item">
                <div class="research-label">Ph.D. Guided</div>
                <div class="research-value">${profile.researchGuidance?.phdGuided || 0}</div>
              </div>
              <div class="research-item">
                <div class="research-label">Ph.D. Ongoing</div>
                <div class="research-value">${profile.researchGuidance?.phdOngoing || 0}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">8. Orientation / Refresher / Training Programmes</div>
          <div class="section-content">
            ${profile.programmesAttended && profile.programmesAttended.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Programme</th><th>Theme</th><th>Organized By</th><th style="width:60px;">Year</th></tr></thead>
              <tbody>${profile.programmesAttended.map((p, i) => `<tr><td>${i+1}</td><td>${p.programme || ''}</td><td>${p.theme || ''}</td><td>${p.organizedBy || ''}</td><td>${p.year || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">9. Book Published / Book Edited</div>
          <div class="section-content">
            ${profile.booksPublished && profile.booksPublished.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name Of Book</th><th>Chapter</th><th>ISBN</th><th>Publication Details</th><th style="width:60px;">Year</th></tr></thead>
              <tbody>${profile.booksPublished.map((b, i) => `<tr><td>${i+1}</td><td>${b.bookName || ''}</td><td>${b.chapter || ''}</td><td>${b.isbn || ''}</td><td>${b.publicationDetails || ''}</td><td>${b.year || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">10. National / International Seminar, Workshop & Conference</div>
          <div class="section-content">
            ${profile.seminarsConferences && profile.seminarsConferences.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Programmes</th><th>Sponsored By</th><th>Organized By</th><th style="width:60px;">Year</th><th>Type</th><th>Paper Title</th></tr></thead>
              <tbody>${profile.seminarsConferences.map((s, i) => `<tr><td>${i+1}</td><td>${s.programme || ''}</td><td>${s.sponsoredBy || ''}</td><td>${s.organizedBy || ''}</td><td>${s.year || ''}</td><td>${s.attendedPresented || ''}</td><td>${s.paperTitle || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">11. Journal / Articles Published</div>
          <div class="section-content">
            ${profile.journalArticles && profile.journalArticles.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Journal / Article Name</th><th>Month / Year</th><th>Vol.No</th><th>Issue No</th><th>Publisher</th><th>Place</th></tr></thead>
              <tbody>${profile.journalArticles.map((j, i) => `<tr><td>${i+1}</td><td>${j.journalName || ''}</td><td>${j.monthYear || ''}</td><td>${j.volumeNo || ''}</td><td>${j.issueNo || ''}</td><td>${j.publisher || ''}</td><td>${j.place || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">12. Project Undertaken</div>
          <div class="section-content">
            ${profile.projects && profile.projects.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Title Of Project</th><th>Principal Investigator</th><th>Sponsored By</th><th style="width:60px;">Year</th><th>Sanctioned Amount</th></tr></thead>
              <tbody>${profile.projects.map((p, i) => `<tr><td>${i+1}</td><td>${p.title || ''}</td><td>${p.principalInvestigator || ''}</td><td>${p.sponsoredBy || ''}</td><td>${p.year || ''}</td><td>₹${p.sanctionedAmount || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">13. Member of The Board Of Studies</div>
          <div class="section-content">
            ${profile.boardOfStudies && profile.boardOfStudies.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name of Institution</th><th>Period</th></tr></thead>
              <tbody>${profile.boardOfStudies.map((b, i) => `<tr><td>${i+1}</td><td>${b.institutionName || ''}</td><td>${b.period || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">14. Other Colleges / Foreign Countries Visited</div>
          <div class="section-content">
            ${profile.countriesVisited && profile.countriesVisited.length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name Of Institution</th><th>Purpose</th><th style="width:60px;">Year</th></tr></thead>
              <tbody>${profile.countriesVisited.map((c, i) => `<tr><td>${i+1}</td><td>${c.institutionName || ''}</td><td>${c.purpose || ''}</td><td>${c.year || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="footer">
          <div class="signature"><div class="signature-line">Principal</div></div>
          <div class="signature"><div class="signature-line">Faculty Signature</div></div>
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
      toast.error('Please allow popups to print the profile');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-sky-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  const pd = profile?.personalDetails || {};

  const StatCard = ({ icon: Icon, label, value, color, subtext }) => (
    <div className="card bg-white hover:shadow-lg transition-shadow">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-600">{label}</p>
          {subtext && <p className="text-xs text-gray-500">{subtext}</p>}
        </div>
      </div>
    </div>
  );

  const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
      {Icon && <Icon className="w-5 h-5 text-sky-600 mt-0.5 flex-shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase">{label}</p>
        <p className="text-sm font-medium text-gray-900 truncate">{value || 'N/A'}</p>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-sky-600 via-cyan-600 to-sky-700 p-8 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="h-20 w-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold backdrop-blur-sm">
                {pd.name?.charAt(0) || 'F'}
              </div>
              <div>
                <h1 className="text-3xl font-bold">{pd.name || 'Faculty Member'}</h1>
                <p className="text-sky-100 mt-1 flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  {pd.designation || 'Not specified'} • {pd.department || 'Not specified'}
                </p>
                <p className="text-sky-100 text-sm mt-1">{pd.email}</p>
              </div>
            </div>
            <div className="flex gap-3 no-print">
              <button 
                onClick={handlePrint}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm px-5 py-2.5 rounded-lg font-medium transition-all"
              >
                <Printer className="w-5 h-5" />
                Print Profile
              </button>
              <button 
                onClick={() => navigate('/faculty/profile')}
                className="flex items-center gap-2 bg-white text-sky-600 hover:bg-sky-50 px-5 py-2.5 rounded-lg font-medium transition-all shadow-lg"
              >
                <Edit3 className="w-5 h-5" />
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            icon={Clock}
            label="Total Experience"
            value={`${stats.totalExperience} years`}
            color="bg-gradient-to-br from-blue-500 to-blue-600"
            subtext={`${pd.experienceThisCollege || 0} yrs in this college`}
          />
          <StatCard 
            icon={GraduationCap}
            label="Qualifications"
            value={stats.qualifications}
            color="bg-gradient-to-br from-purple-500 to-purple-600"
            subtext="Degrees earned"
          />
          <StatCard 
            icon={FileText}
            label="Publications"
            value={stats.publications}
            color="bg-gradient-to-br from-emerald-500 to-emerald-600"
            subtext="Books & Journals"
          />
          <StatCard 
            icon={Microscope}
            label="Research Guidance"
            value={stats.researchGuidance}
            color="bg-gradient-to-br from-orange-500 to-orange-600"
            subtext="Ph.D & M.Phil guided"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Contact Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Contact Card */}
            <div className="card bg-gradient-to-b from-white to-sky-50">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-sky-600" />
                Contact Information
              </h3>
              <div className="space-y-2">
                <InfoRow icon={Mail} label="Email Address" value={pd.email} />
                <InfoRow icon={Phone} label="Phone Number" value={pd.phone} />
                <InfoRow icon={Building2} label="Department" value={pd.department} />
                <InfoRow icon={Calendar} label="Date of Birth" value={pd.dateOfBirth ? new Date(pd.dateOfBirth).toLocaleDateString('en-IN') : 'N/A'} />
                <InfoRow icon={MapPin} label="Address" value={pd.residentialAddress} />
              </div>
            </div>

            {/* Experience Card */}
            <div className="card bg-gradient-to-b from-white to-cyan-50">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-cyan-600" />
                Teaching Experience
              </h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-blue-600 uppercase">Other Colleges</p>
                      <p className="text-3xl font-bold text-blue-900 mt-1">{pd.experienceOtherCollege || 0}</p>
                      <p className="text-xs text-blue-600">Years</p>
                    </div>
                    <Building2 className="w-12 h-12 text-blue-300" />
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-50 to-cyan-100 border border-cyan-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-cyan-600 uppercase">This College</p>
                      <p className="text-3xl font-bold text-cyan-900 mt-1">{pd.experienceThisCollege || 0}</p>
                      <p className="text-xs text-cyan-600">Years</p>
                    </div>
                    <Award className="w-12 h-12 text-cyan-300" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Academic Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Qualifications */}
            {profile?.qualifications?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-purple-600" />
                  Educational Qualifications
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-purple-50 to-purple-100">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-purple-900">S.No</th>
                        <th className="px-4 py-3 text-left font-semibold text-purple-900">Degree</th>
                        <th className="px-4 py-3 text-left font-semibold text-purple-900">Discipline</th>
                        <th className="px-4 py-3 text-left font-semibold text-purple-900">Institution</th>
                        <th className="px-4 py-3 text-left font-semibold text-purple-900">Year</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profile.qualifications.map((q, i) => (
                        <tr key={i} className="border-t hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">{i + 1}</td>
                          <td className="px-4 py-3 font-medium">{q.degree || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{q.discipline || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{q.institution || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{q.year || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Specializations */}
            {profile?.specializations?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-600" />
                  Areas of Specialization
                </h3>
                <div className="flex flex-wrap gap-3">
                  {profile.specializations.map((s, i) => (
                    <span 
                      key={i}
                      className="px-4 py-2 bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 rounded-full text-sm font-medium text-amber-900"
                    >
                      {s.specialization}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Research Guidance */}
            {profile?.researchGuidance && (
              <div className="card bg-gradient-to-r from-orange-50 to-red-50">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Microscope className="w-5 h-5 text-orange-600" />
                  Research Guidance
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                    <p className="text-3xl font-bold text-orange-600">{profile.researchGuidance.phdSupervisorYear || '-'}</p>
                    <p className="text-xs text-gray-600 mt-1">Ph.D. Supervisor Year</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                    <p className="text-3xl font-bold text-blue-600">{profile.researchGuidance.phdGuided || 0}</p>
                    <p className="text-xs text-gray-600 mt-1">Ph.D. Guided</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                    <p className="text-3xl font-bold text-purple-600">{profile.researchGuidance.mphilGuided || 0}</p>
                    <p className="text-xs text-gray-600 mt-1">M.Phil. Guided</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                    <p className="text-3xl font-bold text-green-600">{profile.researchGuidance.phdOngoing || 0}</p>
                    <p className="text-xs text-gray-600 mt-1">Ph.D. Ongoing</p>
                  </div>
                </div>
              </div>
            )}

            {/* Publications */}
            {profile?.journalArticles?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Book className="w-5 h-5 text-green-600" />
                  Journal Articles ({profile.journalArticles.length})
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {profile.journalArticles.map((article, i) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-lg border-l-4 border-green-500">
                      <p className="font-medium text-gray-900">{article.title || article.journalName || 'N/A'}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {article.journalName && `Journal: ${article.journalName}`}
                        {article.monthYear && ` | ${article.monthYear}`}
                        {article.volumeNo && ` | Vol: ${article.volumeNo}`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Seminars & Conferences */}
            {profile?.seminarsConferences?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Presentation className="w-5 h-5 text-indigo-600" />
                  Seminars & Conferences ({profile.seminarsConferences.length})
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {profile.seminarsConferences.map((seminar, i) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-lg border-l-4 border-indigo-500">
                      <p className="font-medium text-gray-900">{seminar.programme || seminar.title || 'N/A'}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {seminar.organizedBy && `Organized by: ${seminar.organizedBy}`}
                        {seminar.year && ` | ${seminar.year}`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {profile?.projects?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-rose-600" />
                  Research Projects ({profile.projects.length})
                </h3>
                <div className="space-y-3">
                  {profile.projects.map((project, i) => (
                    <div key={i} className="p-4 bg-gradient-to-r from-rose-50 to-pink-50 rounded-lg border border-rose-200">
                      <p className="font-semibold text-gray-900">{project.title || 'N/A'}</p>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-gray-600">
                        {project.principalInvestigator && <p><span className="font-medium">PI:</span> {project.principalInvestigator}</p>}
                        {project.sponsoredBy && <p><span className="font-medium">Sponsored by:</span> {project.sponsoredBy}</p>}
                        {project.sanctionedAmount && <p><span className="font-medium">Amount:</span> ₹{project.sanctionedAmount}</p>}
                        {project.period && <p><span className="font-medium">Period:</span> {project.period}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Teaching Experience */}
            {profile?.teachingExperiences?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-teal-600" />
                  Teaching Experience ({profile.teachingExperiences.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-teal-50 to-teal-100">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-teal-900">S.No</th>
                        <th className="px-4 py-3 text-left font-semibold text-teal-900">Level</th>
                        <th className="px-4 py-3 text-left font-semibold text-teal-900">Years</th>
                        <th className="px-4 py-3 text-left font-semibold text-teal-900">Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profile.teachingExperiences.map((t, i) => (
                        <tr key={i} className="border-t hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">{i + 1}</td>
                          <td className="px-4 py-3 font-medium">{t.level || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{t.years || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{t.fromTo || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Positions in College */}
            {profile?.positionsInCollege?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-indigo-600" />
                  Positions Held in College ({profile.positionsInCollege.length})
                </h3>
                <div className="space-y-2">
                  {profile.positionsInCollege.map((p, i) => (
                    <div key={i} className="p-3 bg-indigo-50 rounded-lg border-l-4 border-indigo-500">
                      <p className="font-medium text-gray-900">{p.positionName || 'N/A'}</p>
                      <p className="text-sm text-gray-600 mt-1">{p.duration || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Positions Outside */}
            {profile?.positionsOutside?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-600" />
                  Positions Held Outside ({profile.positionsOutside.length})
                </h3>
                <div className="space-y-2">
                  {profile.positionsOutside.map((p, i) => (
                    <div key={i} className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                      <p className="font-medium text-gray-900">{p.institutionName || 'N/A'}</p>
                      <p className="text-sm text-gray-600 mt-1">{p.positionName} - {p.duration || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Programmes Attended */}
            {profile?.programmesAttended?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-violet-600" />
                  Programmes Attended ({profile.programmesAttended.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-violet-50 to-violet-100">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-violet-900">S.No</th>
                        <th className="px-4 py-3 text-left font-semibold text-violet-900">Programme</th>
                        <th className="px-4 py-3 text-left font-semibold text-violet-900">Theme</th>
                        <th className="px-4 py-3 text-left font-semibold text-violet-900">Organized By</th>
                        <th className="px-4 py-3 text-left font-semibold text-violet-900">Year</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profile.programmesAttended.map((p, i) => (
                        <tr key={i} className="border-t hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">{i + 1}</td>
                          <td className="px-4 py-3 font-medium">{p.programme || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{p.theme || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{p.organizedBy || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{p.year || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Books Published */}
            {profile?.booksPublished?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Library className="w-5 h-5 text-amber-600" />
                  Books Published ({profile.booksPublished.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-amber-50 to-amber-100">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-amber-900">S.No</th>
                        <th className="px-4 py-3 text-left font-semibold text-amber-900">Book Name</th>
                        <th className="px-4 py-3 text-left font-semibold text-amber-900">Chapter</th>
                        <th className="px-4 py-3 text-left font-semibold text-amber-900">ISBN</th>
                        <th className="px-4 py-3 text-left font-semibold text-amber-900">Year</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profile.booksPublished.map((b, i) => (
                        <tr key={i} className="border-t hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">{i + 1}</td>
                          <td className="px-4 py-3 font-medium">{b.bookName || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{b.chapter || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{b.isbn || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{b.year || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Board of Studies */}
            {profile?.boardOfStudies?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <PenTool className="w-5 h-5 text-slate-600" />
                  Board of Studies ({profile.boardOfStudies.length})
                </h3>
                <div className="space-y-2">
                  {profile.boardOfStudies.map((b, i) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-lg border-l-4 border-slate-500">
                      <p className="font-medium text-gray-900">{b.institutionName || 'N/A'}</p>
                      <p className="text-sm text-gray-600 mt-1">{b.period || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Countries Visited */}
            {profile?.countriesVisited?.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Plane className="w-5 h-5 text-sky-600" />
                  Countries Visited ({profile.countriesVisited.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-sky-50 to-sky-100">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-sky-900">S.No</th>
                        <th className="px-4 py-3 text-left font-semibold text-sky-900">Institution</th>
                        <th className="px-4 py-3 text-left font-semibold text-sky-900">Purpose</th>
                        <th className="px-4 py-3 text-left font-semibold text-sky-900">Year</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profile.countriesVisited.map((c, i) => (
                        <tr key={i} className="border-t hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">{i + 1}</td>
                          <td className="px-4 py-3 font-medium">{c.institutionName || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{c.purpose || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{c.year || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
