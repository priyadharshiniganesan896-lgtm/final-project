import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, BookOpen, FileText, LogOut, Menu, X,
  GraduationCap, Building2, UserCog, ClipboardList, BarChart3, Library, User, Edit3, Edit
} from 'lucide-react';

const menuItems = {
  admin: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: Building2, label: 'Departments', path: '/admin/departments' },
    { icon: UserCog, label: 'Staff', path: '/admin/staff' },
    { icon: Users, label: 'Students', path: '/admin/students' },
    { icon: FileText, label: 'TC Reports', path: '/admin/tc/report' },
  ],
  faculty: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/faculty/dashboard' },
    { icon: Users, label: 'Students', path: '/faculty/students' },
    { icon: BookOpen, label: 'Subjects', path: '/faculty/subjects' },
    { icon: Edit, label: 'Marks Entry', path: '/faculty/marks' },
    { icon: BarChart3, label: 'Reports', path: '/faculty/reports' },
  ],
  student: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/student/dashboard' },
    { icon: BookOpen, label: 'Subjects', path: '/student/subjects' },
    { icon: FileText, label: 'Reports', path: '/student/report' },
  ],
  librarian: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/librarian/dashboard' },
    { icon: Library, label: 'Books', path: '/librarian/books' },
    { icon: ClipboardList, label: 'Transactions', path: '/librarian/transactions' },
  ]
};

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menu = menuItems[user?.role] || [];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="w-64 bg-gradient-to-b from-gray-900 via-gray-800 to-black text-white fixed h-full z-50 shadow-2xl">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-blue-900 rounded-xl">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-xl font-bold">College ERP</h1>
                <p className="text-xs text-gray-400 uppercase tracking-wider">{user?.role}</p>
              </div>
            </div>

            <nav className="space-y-2">
              {menu.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={isActive ? 'sidebar-link-active' : 'sidebar-link text-white'}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="absolute bottom-0 w-full p-6">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-red-600 hover:bg-red-700 transition-all shadow-lg"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <div className={`flex-1 ${sidebarOpen ? 'ml-64' : 'ml-0'} transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white shadow-md sticky top-0 z-40 border-b-2 border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-all"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="font-semibold text-gray-900">{user?.name}</p>
                <p className="text-sm text-gray-600">{user?.userId}</p>
              </div>
              {user?.photo ? (
                <img
                  src={`/${user.photo}`}
                  alt={user.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-300"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-blue-900 flex items-center justify-center text-white font-bold text-lg">
                  {user?.name?.charAt(0)}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
