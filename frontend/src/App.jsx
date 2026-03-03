import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import Departments from './pages/admin/Departments.jsx';
import StaffList from './pages/admin/StaffList.jsx';
import StudentList from './pages/admin/StudentList.jsx';
import AddStudent from './pages/admin/AddStudent.jsx';
import TCReport from './pages/admin/TCReport.jsx';
import TCForm from './pages/admin/TCForm.jsx';
import TCIssuedList from './pages/admin/TCIssuedList.jsx';
import TCPrint from './pages/admin/TCPrint.jsx';
import FacultyDashboard from './pages/faculty/Dashboard.jsx';
import FacultyStudents from './pages/faculty/Students.jsx';
import Subjects from './pages/faculty/Subjects.jsx';
import ExamReport from './pages/faculty/ExamReport.jsx';
import UpdateProfile from './pages/faculty/UpdateProfile.jsx';
import MarksEntry from './pages/faculty/MarksEntry.jsx';
import SubjectWise from './pages/faculty/SubjectWise.jsx';
import ClassWise from './pages/faculty/ClassWise.jsx';
import StudentDashboard from './pages/student/Dashboard.jsx';
import StudentSubjects from './pages/student/Subjects.jsx';
import StudentReport from './pages/student/Report.jsx';
import LibrarianDashboard from './pages/librarian/Dashboard.jsx';
import Books from './pages/librarian/Books.jsx';
import BookTransactions from './pages/librarian/Transactions.jsx';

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
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<Login />} />
          
          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/departments" element={<ProtectedRoute roles={['admin']}><Departments /></ProtectedRoute>} />
          <Route path="/admin/staff" element={<ProtectedRoute roles={['admin']}><StaffList /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute roles={['admin']}><StudentList /></ProtectedRoute>} />
          <Route path="/admin/students/add" element={<ProtectedRoute roles={['admin']}><AddStudent /></ProtectedRoute>} />
          <Route path="/admin/students/edit/:id" element={<ProtectedRoute roles={['admin']}><AddStudent /></ProtectedRoute>} />
          <Route path="/admin/tc/report" element={<ProtectedRoute roles={['admin']}><TCReport /></ProtectedRoute>} />
          <Route path="/admin/tc/form" element={<ProtectedRoute roles={['admin']}><TCForm /></ProtectedRoute>} />
          <Route path="/admin/tc/issued" element={<ProtectedRoute roles={['admin']}><TCIssuedList /></ProtectedRoute>} />
          <Route path="/admin/tc/print/:id" element={<ProtectedRoute roles={['admin']}><TCPrint /></ProtectedRoute>} />
          
          {/* Faculty Routes */}
          <Route path="/faculty/dashboard" element={<ProtectedRoute roles={['faculty']}><FacultyDashboard /></ProtectedRoute>} />
          <Route path="/faculty/students" element={<ProtectedRoute roles={['faculty']}><FacultyStudents /></ProtectedRoute>} />
          <Route path="/faculty/subjects" element={<ProtectedRoute roles={['faculty']}><Subjects /></ProtectedRoute>} />
          <Route path="/faculty/reports" element={<ProtectedRoute roles={['faculty']}><ExamReport /></ProtectedRoute>} />
          <Route path="/faculty/profile" element={<ProtectedRoute roles={['faculty']}><UpdateProfile /></ProtectedRoute>} />
          <Route path="/faculty/marks" element={<ProtectedRoute roles={['faculty']}><MarksEntry /></ProtectedRoute>} />
          <Route path="/faculty/marks/subject-wise" element={<ProtectedRoute roles={['faculty']}><SubjectWise /></ProtectedRoute>} />
          <Route path="/faculty/marks/class-wise" element={<ProtectedRoute roles={['faculty']}><ClassWise /></ProtectedRoute>} />
          
          {/* Student Routes */}
          <Route path="/student/dashboard" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/subjects" element={<ProtectedRoute roles={['student']}><StudentSubjects /></ProtectedRoute>} />
          <Route path="/student/report" element={<ProtectedRoute roles={['student']}><StudentReport /></ProtectedRoute>} />
          
          {/* Librarian Routes */}
          <Route path="/librarian/dashboard" element={<ProtectedRoute roles={['librarian']}><LibrarianDashboard /></ProtectedRoute>} />
          <Route path="/librarian/books" element={<ProtectedRoute roles={['librarian']}><Books /></ProtectedRoute>} />
          <Route path="/librarian/transactions" element={<ProtectedRoute roles={['librarian']}><BookTransactions /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
