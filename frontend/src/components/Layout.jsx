import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  LayoutDashboard, Users, BookOpen, FileText, LogOut, Menu, X,
  GraduationCap, Building2, UserCog, ClipboardList, BarChart3, Library, User, Globe, Megaphone,
  Pencil, FileUp, Clipboard, ChevronDown, BookMarked, Heart, Calendar, Key
} from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

const getUploadImageUrl = (value) => {
  if (!value) return null;
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  const clean = value.replace(/\\/g, '/').replace(/^\/+/, '');
  const path = clean.startsWith('uploads/') ? clean : `uploads/${clean}`;
  return `${BACKEND_URL}/${path}`;
};

const menuItems = {
  admin: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: Building2, label: 'Departments', path: '/admin/departments' },
    { icon: UserCog, label: 'Staff', path: '/admin/staff' },
    { icon: Users, label: 'Students', path: '/admin/students' },
    { icon: FileText, label: 'TC Reports', path: '/admin/tc/report' },
    { icon: GraduationCap, label: 'Alumni', path: '/admin/alumni' },
    { icon: Heart, label: 'Website', path: '/admin/website?tab=college-activities' },
    { icon: Key, label: 'Change Password', path: '/change-password' },
  ],
  faculty: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/faculty/dashboard' },
    { icon: Calendar, label: 'Timetable', path: '/faculty/timetable' },
    { icon: Users, label: 'Students', path: '/faculty/students' },
    { icon: BookOpen, label: 'Subjects', path: '/faculty/subjects' },
    { icon: Pencil, label: 'Mark Entry', path: '/faculty/marks' },
    { icon: FileUp, label: 'E-Content', path: '/faculty/e-content' },
    { icon: Key, label: 'Change Password', path: '/change-password' },
  ],
  hod: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/faculty/dashboard' },
    { icon: Calendar, label: 'Timetable', path: '/admin/timetable' },
    { icon: Megaphone, label: 'Announcements', path: '/admin/hod-announcements' },
    { icon: Building2, label: 'My Department', path: '/hod/department' },
    { icon: Users, label: 'Students', path: '/faculty/students' },
    { icon: BookOpen, label: 'Subjects', path: '/faculty/subjects' },
    { icon: Pencil, label: 'Mark Entry', path: '/faculty/marks' },
    { icon: FileUp, label: 'E-Content', path: '/faculty/e-content' },
    { icon: Key, label: 'Change Password', path: '/change-password' },
  ],
  student: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/student/dashboard' },
    { icon: Calendar, label: 'Timetable', path: '/student/timetable' },
    { icon: BookOpen, label: 'Subjects', path: '/student/subjects' },
    { icon: FileUp, label: 'E-Content', path: '/student/e-content' },
    { icon: FileText, label: 'Reports', path: '/student/report' },
    { icon: Key, label: 'Change Password', path: '/change-password' },
  ],
  librarian: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/librarian/dashboard' },
    { icon: Library, label: 'Books', path: '/librarian/books' },
    { icon: ClipboardList, label: 'Transactions', path: '/librarian/transactions' },
    { icon: User, label: 'Profile', path: '/librarian/profile' },
    { icon: Key, label: 'Change Password', path: '/change-password' },
  ],
  activity_admin: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/activity-admin/dashboard' },
    { icon: Key, label: 'Change Password', path: '/change-password' }
  ]
};

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [examExpanded, setExamExpanded] = useState(true);
  const [libraryExpanded, setLibraryExpanded] = useState(true);
  const [websiteExpanded, setWebsiteExpanded] = useState(true);
  const [collegeLogo, setCollegeLogo] = useState('/uploads/CLGLOGO.jpeg');
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHeaderFooter = async () => {
      try {
        const res = await api.get('/website/header-footer');
        if (res.data?.header?.collegeLogo) {
          setCollegeLogo(res.data.header.collegeLogo);
        }
      } catch (error) {
        console.error('Error fetching header/footer:', error);
      }
    };
    fetchHeaderFooter();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const examPaths = ['/admin/examination', '/faculty/marks', '/faculty/e-content', '/student/e-content'];
    const libraryPaths = ['/admin/library'];
    const websitePaths = ['/admin/website', '/admin/academic-departments', '/admin/department-management', '/admin/activities'];
    const fullPath = location.pathname + location.search;
    if (examPaths.some(path => location.pathname.includes(path))) {
      setExamExpanded(true);
    }
    if (libraryPaths.some(path => location.pathname.includes(path))) {
      setLibraryExpanded(true);
    }
    if (websitePaths.some(path => fullPath.includes(path))) {
      setWebsiteExpanded(true);
    }
  }, [location.pathname, location.search]);

  const menu = menuItems[user?.role] || [];

  const isSubmenuActive = (submenu) => {
    const fullPath = location.pathname + location.search;
    return submenu.some(item => fullPath === item.path || location.pathname === item.path);
  };

  const isActive = (path) => {
    const fullPath = location.pathname + location.search;
    return fullPath === path || location.pathname === path;
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="w-64 bg-gradient-to-b from-gray-900 via-gray-800 to-black text-white fixed h-full z-50 shadow-2xl">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-blue-100 rounded-xl w-12 h-13 flex items-center justify-center overflow-hidden">
                <img src="/uploads/CLGLOGO.jpeg" alt="College Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="text-xl font-bold">GASCV</h1>
                <p className="text-xs text-gray-400 uppercase tracking-wider">{user?.role}</p>
              </div>
            </div>

            <nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-200px)]">
              {menu.map((item, index) => {
                const Icon = item.icon;
                
                if (item.submenu) {
                  const isLibrary = item.label === 'Library';
                  const isWebsite = item.label === 'Website Settings';
                  const isExpanded = (isLibrary ? libraryExpanded : isWebsite ? websiteExpanded : examExpanded) || isSubmenuActive(item.submenu);
                  
                  return (
                    <div key={index}>
                      <button
                        onClick={() => isLibrary ? setLibraryExpanded(!libraryExpanded) : isWebsite ? setWebsiteExpanded(!websiteExpanded) : setExamExpanded(!examExpanded)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${isSubmenuActive(item.submenu) ? 'bg-blue-600/50 text-white' : 'text-gray-300 hover:bg-gray-800'}`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-5 h-5" />
                          <span>{item.label}</span>
                        </div>
                        <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                      
                      {isExpanded && (
                        <div className="ml-4 mt-1 space-y-1">
                          {item.submenu.map((subItem) => {
                            const SubIcon = subItem.icon;
                            const subIsActive = isActive(subItem.path);
                            
                            return (
                              <Link
                                key={subItem.path}
                                to={subItem.path}
                                className={subIsActive ? 'sidebar-link-active' : 'sidebar-link text-gray-400 hover:text-white'}
                              >
                                <SubIcon className="w-4 h-4" />
                                <span>{subItem.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={isActive(item.path) ? 'sidebar-link-active' : 'sidebar-link text-white'}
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
                  src={getUploadImageUrl(user.photo)}
                  alt={user.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-300"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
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
