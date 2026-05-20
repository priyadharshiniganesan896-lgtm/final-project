import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import Departments from './pages/admin/Departments.jsx';
import AdminSubjects from './pages/admin/Subjects.jsx';
import StaffList from './pages/admin/StaffList.jsx';
import StudentList from './pages/admin/StudentList.jsx';
import StaffProfilePrint from './pages/admin/StaffProfilePrint.jsx';
import StaffReportPrint from './pages/admin/StaffReportPrint.jsx';
import StudentSubjectReportPrint from './pages/admin/StudentSubjectReportPrint.jsx';
import StudentFullReportPrint from './pages/admin/StudentFullReportPrint.jsx';
import AddStudent from './pages/admin/AddStudent.jsx';
import TCReport from './pages/admin/TCReport.jsx';
import TCForm from './pages/admin/TCForm.jsx';
import TCIssuedList from './pages/admin/TCIssuedList.jsx';
import TCPrint from './pages/admin/TCPrint.jsx';
import ChangePassword from './pages/shared/ChangePassword.jsx';
import FacultyDashboard from './pages/faculty/Dashboard.jsx';
import FacultyStudents from './pages/faculty/Students.jsx';
import Subjects from './pages/faculty/Subjects.jsx';
import ExamReport from './pages/faculty/ExamReport.jsx';
import UpdateProfile from './pages/faculty/UpdateProfile.jsx';
import FacultyMarksEntry from './pages/faculty/FacultyMarksEntry.jsx';
import SubjectWise from './pages/faculty/SubjectWise.jsx';
import MarksEntry from './pages/faculty/MarksEntry.jsx';

import MarkEntry from './pages/faculty/MarkEntry.jsx';
import FacultyEContent from './pages/faculty/EContent.jsx';
import StudentDashboard from './pages/student/Dashboard.jsx';
import StudentSubjects from './pages/student/Subjects.jsx';
import StudentEContent from './pages/student/EContent.jsx';
import LibrarianDashboard from './pages/librarian/Dashboard.jsx';
import Books from './pages/librarian/Books.jsx';
import BookTransactions from './pages/librarian/Transactions.jsx';
import BookTransactionPrint from './pages/librarian/BookTransactionPrint.jsx';
import LibrarianProfile from './pages/librarian/Profile.jsx';
import LibrarianProfilePrint from './pages/librarian/ProfilePrint.jsx';
import WebsiteLayout from './components/WebsiteLayout.jsx';
import WebsiteHome from './pages/website/Home.jsx';
import WebsiteAbout from './pages/website/About.jsx';
import WebsiteCommittee from './pages/website/Committee.jsx';
import WebsitePrincipal from './pages/website/Principal.jsx';
// import WebsiteEvents from './pages/website/Events.jsx';
import WebsiteGallery from './pages/website/Gallery.jsx';
import WebsiteStaff from './pages/website/Staff.jsx';
import WebsiteDepartments from './pages/website/Departments.jsx';
import WebsiteAlumni from './pages/website/Alumni.jsx';
import WebsiteManagement from './pages/admin/WebsiteManagement.jsx';
import WebsiteFeeStructure from './pages/website/FeeStructure.jsx';
import WebsiteAcademicDepartment from './pages/website/AcademicDepartment.jsx';
import WebsiteActivities from './pages/website/Activities.jsx';
import CollegeActivityPage from './pages/website/CollegeActivity.jsx';
import WebsiteIQAC from './pages/website/IQAC.jsx';
import WebsiteNIRF from './pages/website/NIRF.jsx';
import WebsiteELinks from './pages/website/ELinks.jsx';
import WebsiteAnnouncements from './pages/website/Announcements.jsx';
import NotificationDetails from './pages/website/NotificationDetails.jsx';
// import WebsiteInstructions from './pages/website/Instructions.jsx';
import DepartmentPage from './pages/website/Department.jsx';
import WebsiteOffice from './pages/website/Office.jsx';
import WebsiteFacilities from './pages/website/Facilities.jsx';
import WebsiteFacultyProfile from './pages/website/FacultyProfile.jsx';
import HODAnnouncements from './pages/admin/HODAnnouncements.jsx';
import DepartmentGalleryManagement from './pages/admin/DepartmentGalleryManagement.jsx';
import AcademicDepartmentManagement from './pages/admin/AcademicDepartmentManagement.jsx';
import HODMarksEntry from './pages/hod/HODMarksEntry.jsx';
import ActivityManagement from './pages/admin/ActivityManagement.jsx';
import ExaminationManagement from './pages/admin/ExaminationManagement.jsx';
import AdminEContent from './pages/admin/EContentManagement.jsx';
import AddBook from './pages/admin/AddBook.jsx';
import AlumniManagement from './pages/admin/AlumniManagement.jsx';
import TimetableManagement from './pages/admin/TimetableManagement.jsx';
import ActivityAdminDashboard from './pages/admin/ActivityAdminDashboard.jsx';
import FacultyTimetable from './pages/faculty/Timetable.jsx';
import StudentTimetable from './pages/student/Timetable.jsx';
import Examination from './pages/faculty/Examination.jsx';
import StudentReport from './pages/student/Report.jsx';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;

  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<WebsiteLayout><WebsiteHome /></WebsiteLayout>} />
          <Route path="/about" element={<WebsiteLayout><WebsiteAbout /></WebsiteLayout>} />
          <Route path="/committee" element={<WebsiteLayout><WebsiteCommittee /></WebsiteLayout>} />
          <Route path="/principal" element={<WebsiteLayout><WebsitePrincipal /></WebsiteLayout>} />
          {/* <Route path="/events" element={<WebsiteLayout><WebsiteEvents /></WebsiteLayout>} /> */}
          <Route path="/gallery" element={<WebsiteLayout><WebsiteGallery /></WebsiteLayout>} />
          <Route path="/staff" element={<WebsiteLayout><WebsiteStaff /></WebsiteLayout>} />
          <Route path="/departments" element={<WebsiteLayout><WebsiteDepartments /></WebsiteLayout>} />
          <Route path="/fee-structure" element={<WebsiteLayout><WebsiteFeeStructure /></WebsiteLayout>} />
          <Route path="/academic" element={<Navigate to="/academic/arts" replace />} />
          <Route path="/academic/:type" element={<WebsiteLayout><WebsiteAcademicDepartment /></WebsiteLayout>} />
          <Route path="/department/:deptId" element={<WebsiteLayout><DepartmentPage /></WebsiteLayout>} />
          <Route path="/academic-department/:id" element={<WebsiteLayout><DepartmentPage /></WebsiteLayout>} />
          <Route path="/office" element={<WebsiteLayout><WebsiteOffice /></WebsiteLayout>} />
          {/* <Route path="/about/infrastructure/:type?" element={<WebsiteLayout><WebsiteAbout /></WebsiteLayout>} /> */}
          <Route path="/activities" element={<WebsiteLayout><WebsiteActivities /></WebsiteLayout>} />
           <Route path="/activities/:type" element={<WebsiteLayout><CollegeActivityPage /></WebsiteLayout>} />
          <Route path="/iqac/:type?" element={<WebsiteLayout><WebsiteIQAC /></WebsiteLayout>} />
          <Route path="/nirf" element={<WebsiteLayout><WebsiteNIRF /></WebsiteLayout>} />
          <Route path="/elinks" element={<WebsiteLayout><WebsiteELinks /></WebsiteLayout>} />
          <Route path="/announcements" element={<WebsiteLayout><WebsiteAnnouncements /></WebsiteLayout>} />
          <Route path="/notification/:id" element={<WebsiteLayout><NotificationDetails /></WebsiteLayout>} />
          <Route path="/facilities" element={<WebsiteLayout><WebsiteFacilities /></WebsiteLayout>} />
          <Route path="/facilities/:type" element={<WebsiteLayout><WebsiteFacilities /></WebsiteLayout>} />
          <Route path="/faculty/:id" element={<WebsiteLayout><WebsiteFacultyProfile /></WebsiteLayout>} />
          <Route path="/alumni" element={<WebsiteLayout><WebsiteAlumni /></WebsiteLayout>} />
          <Route path="/departments" element={<WebsiteLayout><WebsiteDepartments /></WebsiteLayout>} />
          <Route path="/login" element={<Navigate to="/admin-login" replace />} />
          <Route path="/admin-login" element={<Login />} />
          
          {/* Sub-Admin Routes */}
          <Route path="/activity-admin/dashboard" element={<ProtectedRoute roles={['activity_admin']}><ActivityAdminDashboard /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/departments" element={<ProtectedRoute roles={['admin']}><Departments /></ProtectedRoute>} />
          <Route path="/admin/subjects" element={<ProtectedRoute roles={['admin']}><AdminSubjects /></ProtectedRoute>} />
          <Route path="/admin/staff" element={<ProtectedRoute roles={['admin']}><StaffList /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute roles={['admin']}><StudentList /></ProtectedRoute>} />
          <Route path="/admin/students/add" element={<ProtectedRoute roles={['admin']}><AddStudent /></ProtectedRoute>} />
          <Route path="/admin/students/edit/:id" element={<ProtectedRoute roles={['admin']}><AddStudent /></ProtectedRoute>} />
          <Route path="/admin/staff/print/:id" element={<ProtectedRoute roles={['admin']}><StaffProfilePrint /></ProtectedRoute>} />
          <Route path="/admin/reports/staff" element={<ProtectedRoute roles={['admin']}><StaffReportPrint /></ProtectedRoute>} />
          <Route path="/admin/reports/student-subject" element={<ProtectedRoute roles={['admin']}><StudentSubjectReportPrint /></ProtectedRoute>} />
          <Route path="/admin/reports/student-full" element={<ProtectedRoute roles={['admin']}><StudentFullReportPrint /></ProtectedRoute>} />
          <Route path="/admin/tc/report" element={<ProtectedRoute roles={['admin']}><TCReport /></ProtectedRoute>} />
          <Route path="/admin/tc/form" element={<ProtectedRoute roles={['admin']}><TCForm /></ProtectedRoute>} />
          <Route path="/admin/tc/issued" element={<ProtectedRoute roles={['admin']}><TCIssuedList /></ProtectedRoute>} />
          <Route path="/admin/tc/print/:id" element={<ProtectedRoute roles={['admin']}><TCPrint /></ProtectedRoute>} />
          <Route path="/admin/website" element={<ProtectedRoute roles={['admin']}><WebsiteManagement /></ProtectedRoute>} />
          <Route path="/admin/academic-departments" element={<ProtectedRoute roles={['admin']}><AcademicDepartmentManagement /></ProtectedRoute>} />
          <Route path="/hod/department" element={<ProtectedRoute roles={['hod']}><AcademicDepartmentManagement /></ProtectedRoute>} />
          <Route path="/hod/marks" element={<ProtectedRoute roles={['hod']}><HODMarksEntry /></ProtectedRoute>} />
          <Route path="/admin/department-management" element={<ProtectedRoute roles={['admin']}><DepartmentGalleryManagement /></ProtectedRoute>} />
          <Route path="/admin/activities" element={<ProtectedRoute roles={['admin']}><ActivityManagement /></ProtectedRoute>} />
          <Route path="/admin/hod-announcements" element={<ProtectedRoute roles={['admin', 'hod']}><HODAnnouncements /></ProtectedRoute>} />
          <Route path="/admin/examination" element={<ProtectedRoute roles={['admin']}><ExaminationManagement /></ProtectedRoute>} />
          <Route path="/admin/examination/mark-entry" element={<ProtectedRoute roles={['admin']}><MarksEntry /></ProtectedRoute>} />
          <Route path="/admin/examination/e-content" element={<ProtectedRoute roles={['admin']}><AdminEContent /></ProtectedRoute>} />
          <Route path="/admin/library/add-book" element={<ProtectedRoute roles={['admin']}><AddBook /></ProtectedRoute>} />
          <Route path="/admin/library/books" element={<ProtectedRoute roles={['admin']}><AddBook /></ProtectedRoute>} />
          <Route path="/admin/alumni" element={<ProtectedRoute roles={['admin']}><AlumniManagement /></ProtectedRoute>} />
          <Route path="/admin/timetable" element={<ProtectedRoute roles={['admin', 'hod']}><TimetableManagement /></ProtectedRoute>} />
          <Route path="/change-password" element={<ProtectedRoute roles={['admin', 'faculty', 'hod', 'student', 'librarian']}><ChangePassword /></ProtectedRoute>} />
          
          {/* Faculty Routes */}
          <Route path="/faculty/dashboard" element={<ProtectedRoute roles={['faculty', 'hod']}><FacultyDashboard /></ProtectedRoute>} />
          <Route path="/faculty/students" element={<ProtectedRoute roles={['faculty', 'hod']}><FacultyStudents /></ProtectedRoute>} />
          <Route path="/faculty/subjects" element={<ProtectedRoute roles={['faculty', 'hod']}><Subjects /></ProtectedRoute>} />
          <Route path="/faculty/reports" element={<ProtectedRoute roles={['faculty', 'hod']}><ExamReport /></ProtectedRoute>} />
          <Route path="/faculty/reports/staff" element={<ProtectedRoute roles={['faculty', 'hod']}><StaffReportPrint /></ProtectedRoute>} />
          <Route path="/faculty/profile" element={<ProtectedRoute roles={['faculty', 'hod']}><UpdateProfile /></ProtectedRoute>} />
          <Route path="/faculty/marks" element={<ProtectedRoute roles={['faculty', 'hod']}><FacultyMarksEntry /></ProtectedRoute>} />
          <Route path="/faculty/marks/subject-wise" element={<ProtectedRoute roles={['faculty', 'hod']}><SubjectWise /></ProtectedRoute>} />

          <Route path="/faculty/e-content" element={<ProtectedRoute roles={['faculty', 'hod']}><FacultyEContent /></ProtectedRoute>} />
          <Route path="/faculty/timetable" element={<ProtectedRoute roles={['faculty', 'hod']}><FacultyTimetable /></ProtectedRoute>} />
          <Route path="/faculty/examination" element={<ProtectedRoute roles={['faculty', 'hod']}><Examination /></ProtectedRoute>} />
          
          {/* Student Routes */}
          <Route path="/student/dashboard" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/subjects" element={<ProtectedRoute roles={['student']}><StudentSubjects /></ProtectedRoute>} />
          <Route path="/student/reports/subject" element={<ProtectedRoute roles={['student']}><StudentSubjectReportPrint /></ProtectedRoute>} />
          <Route path="/student/reports/full" element={<ProtectedRoute roles={['student']}><StudentFullReportPrint /></ProtectedRoute>} />
          <Route path="/student/e-content" element={<ProtectedRoute roles={['student']}><StudentEContent /></ProtectedRoute>} />
          <Route path="/student/timetable" element={<ProtectedRoute roles={['student']}><StudentTimetable /></ProtectedRoute>} />
          <Route path="/student/report" element={<ProtectedRoute roles={['student']}><StudentReport /></ProtectedRoute>} />
          
          {/* Librarian Routes */}
          <Route path="/librarian/dashboard" element={<ProtectedRoute roles={['librarian']}><LibrarianDashboard /></ProtectedRoute>} />
          <Route path="/librarian/books" element={<ProtectedRoute roles={['librarian']}><Books /></ProtectedRoute>} />
          <Route path="/librarian/transactions" element={<ProtectedRoute roles={['librarian']}><BookTransactions /></ProtectedRoute>} />
          <Route path="/librarian/transactions/print" element={<ProtectedRoute roles={['librarian']}><BookTransactionPrint /></ProtectedRoute>} />
          <Route path="/librarian/profile" element={<ProtectedRoute roles={['librarian']}><LibrarianProfile /></ProtectedRoute>} />
          <Route path="/librarian/profile/print" element={<ProtectedRoute roles={['librarian']}><LibrarianProfilePrint /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
