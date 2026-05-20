import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { Menu, X, GraduationCap, Building2, Users, Calendar, Image, BookOpen, Phone, Mail, MapPin, ChevronDown } from 'lucide-react';
import api from '../services/api';

export default function WebsiteLayout({ children }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [headerFooter, setHeaderFooter] = useState({
    header: { 
      collegeName: 'Government Arts and Science College', 
      tagline: 'Veerapandi, Theni (Dt)', 
      // phone: '+91 1234567890', 
      // email: 'info@trinitycollege.edu', 
      affiliatedTo: 'Affiliated to Madurai Kamaraj University',
      collegeLogo: '/uploads/CLGLOGO.jpeg',
      govtLogo: '/uploads/TNLOGO.png'
    },
    footer: { about: 'Committed to providing quality education and fostering academic excellence since 1995.', address: 'Veerapandi, Theni (Dt) - 625534' }
  });
  const [departments, setDepartments] = useState({ arts: [], science: [] });
  const [activities, setActivities] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const dropdownRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setOpenDropdown(null);
  }, [location]);

  useEffect(() => {
    fetchHeaderFooter();
    fetchDepartments();
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const res = await api.get('/activity-groups');
      setActivities(res.data);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/website/departments');
      const allDepts = res.data;
      
      // Handle "Arts & Science" courseType by categorizing based on course name
      const artsDepts = allDepts.filter(d => {
        const courseType = d.courseType?.toLowerCase() || '';
        const course = d.course?.toLowerCase() || '';
        // Include if courseType contains 'arts' OR if it's B.A/M.A
        return courseType.includes('arts') || course.includes('b.a') || course.includes('m.a');
      });
      
      const scienceDepts = allDepts.filter(d => {
        const courseType = d.courseType?.toLowerCase() || '';
        const course = d.course?.toLowerCase() || '';
        // Include if courseType contains 'science' OR if it's B.Sc/M.Sc
        return courseType.includes('science') || course.includes('b.sc') || course.includes('m.sc');
      });
      
      console.log('Arts Departments:', artsDepts.map(d => d.branch));
      console.log('Science Departments:', scienceDepts.map(d => d.branch));
      
      setDepartments({
        arts: artsDepts,
        science: scienceDepts
      });
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    } finally {
      setLoadingDepts(false);
    }
  };

  const generateSlug = (branch) => {
    return branch.toLowerCase().replace(/\s+/g, '-');
  };

  const fetchHeaderFooter = async () => {
    try {
      const res = await api.get('/website/header-footer');
      if (res.data.header || res.data.footer) {
        setHeaderFooter({
          header: { 
            collegeName: 'Government Arts and Science College', 
            tagline: 'Veerapandi, Theni (Dt)', 
            phone: '+91 1234567890', 
            email: 'info@trinitycollege.edu', 
            affiliatedTo: 'Affiliated to Madurai Kamaraj University',
            collegeLogo: '/uploads/CLGLOGO.jpeg',
            govtLogo: '/uploads/TNLOGO.png',
            ...res.data.header 
          },
          footer: { about: 'Committed to providing quality education and fostering academic excellence .', address: 'Veerapandi, Theni (Dt) - 625534', ...res.data.footer }
        });
      }
    } catch (error) {
      console.error('Failed to fetch header-footer');
    }
  };

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About' },
    { 
      label: 'Administration', 
      dropdown: [
        { path: '/principal', label: 'Principal' },
        { path: '/office', label: 'Office' },
        { path: '/committee', label: 'College Committees' },
        { path: '/fee-structure', label: 'Fee Structure' }
      ]
    },
    { 
      label: 'Academic', 
      dropdown: [
        { 
          label: 'Arts Department',
          subDropdown: departments.arts.length > 0 
            ? [
                { path: '/academic/arts', label: 'Arts Overview' },
                ...departments.arts.map(dept => ({ 
                  path: `/department/${generateSlug(dept.branch)}`, 
                  label: dept.branch 
                }))
              ]
            : [
                { path: '/academic/arts', label: 'Arts Overview' },
                { path: '/department/tamil', label: 'Tamil' },
                { path: '/department/english', label: 'English' },
                { path: '/department/commerce', label: 'Commerce' },
                { path: '/department/history', label: 'History' },
                { path: '/department/economics', label: 'Economics' },
                { path: '/department/bba', label: 'BBA' }
              ]
        },
        { 
          label: 'Science Department',
          subDropdown: departments.science.length > 0
            ? [
                { path: '/academic/science', label: 'Science Overview' },
                ...departments.science.map(dept => ({ 
                  path: `/department/${generateSlug(dept.branch)}`, 
                  label: dept.branch 
                }))
              ]
            : [
                { path: '/academic/science', label: 'Science Overview' },
                { path: '/department/computer-science', label: 'Computer Science' },
                { path: '/department/mathematics', label: 'Mathematics' },
                { path: '/department/physics', label: 'Physics' },
                { path: '/department/chemistry', label: 'Chemistry' },
                { path: '/department/computer-applications', label: 'Computer Applications' },
                { path: '/department/biology', label: 'Biology' }
              ]
        }
      ]
    },
    { 
      label: 'Activities', 
      dropdown: activities.length > 0 
        ? [
            { path: '/activities', label: 'All Activities Overview' },
            ...activities.map(act => ({ path: `/activities/${act._id}`, label: act.name }))
          ]
        : [
            { path: '/activities', label: 'All Activities Overview' },
            { path: '/activities/nss', label: 'NSS' },
            { path: '/activities/ncc', label: 'NCC' },
            { path: '/activities/jrc', label: 'JRC' },
            { path: '/activities/yrc', label: 'YRC' },
            { path: '/activities/ngc', label: 'NGC' }
          ]
    },
    { 
      label: 'IQAC', 
      dropdown: [
        { path: '/iqac/members', label: 'IQAC Members' },
        { path: '/iqac/aishe', label: 'AISHE' },
        { path: '/iqac/aishe-members', label: 'AISHE Members' },
        { path: '/iqac/rusa', label: 'RUSA' }
      ]
    },
    { path: '/nirf', label: 'NIRF' }
  ];

  const isActive = (path) => location.pathname === path;

  const handleDropdownToggle = (label) => {
    setOpenDropdown(openDropdown === label ? null : label);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-xl py-1' : 'bg-white/95 backdrop-blur-sm shadow-lg py-0'
      }`}>
        <div className="container mx-auto px-4">
          {/* Header with Logo and College Info */}
          <div className="flex items-center justify-between py-0">
            {/* Left Logo - College Logo */}
            <div className="flex-shrink-0 w-24">
              {headerFooter.header?.collegeLogo && headerFooter.header.collegeLogo.trim() ? (
                <img 
                  src={headerFooter.header.collegeLogo.startsWith('http') ? headerFooter.header.collegeLogo : `http://localhost:5000${headerFooter.header.collegeLogo}`} 
                  alt="College Logo" 
                  className="w-32 h-32   object-contain" 
                />
              ) : null}
            </div>

            {/* Center - College Information */}
            <div className="flex-1 text-center px-4">
              <h1 className={`text-xl md:text-2xl font-bold text-indigo-900`}>
                {headerFooter.header?.collegeName || 'Government Arts and Science College'}
              </h1>
              <p className={`text-sm ${scrolled ? 'text-gray-500' : 'text-gray-600'} font-medium`}>
                {headerFooter.header?.tagline || 'Veerapandi, Theni (Dt)'}
              </p>
              <p className={`text-xs ${scrolled ? 'text-gray-400' : 'text-gray-500'}`}>
                {headerFooter.header?.affiliatedTo || 'Affiliated to Madurai Kamaraj University'}
              </p>
            </div>

            {/* Right Logo - Government Logo */}
            <div className="flex-shrink-0 w-24">
              {headerFooter.header?.govtLogo && headerFooter.header.govtLogo.trim() ? (
                <img 
                  src={headerFooter.header.govtLogo.startsWith('http') ? headerFooter.header.govtLogo : `http://localhost:5000${headerFooter.header.govtLogo}`} 
                  alt="Government Logo" 
                  className="w-20 h-20 object-contain" 
                />
              ) : null}
            </div>
          </div>

          {/* Navigation Bar */}
          <div className="flex items-center justify-between border-t border-gray-200 pt-2 pb-2">
            <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center" ref={dropdownRef}>
              {navLinks.map((link, index) => (
                link.dropdown ? (
                  <div key={link.label} className="relative group">
                    <button
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                        openDropdown === link.label
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-700 hover:bg-indigo-50 hover:text-indigo-600'
                      }`}
                      onClick={() => handleDropdownToggle(link.label)}
                      onMouseEnter={() => setOpenDropdown(link.label)}
                    >
                      {link.label}
                      <ChevronDown className={`w-4 h-4 transition-transform ${openDropdown === link.label ? 'rotate-180' : ''}`} />
                    </button>
                    {openDropdown === link.label && (
                      <div className="absolute top-full left-0 mt-1 bg-white shadow-xl rounded-lg py-2 min-w-[180px] z-50">
                        {link.dropdown.map((item) => (
                          item.subDropdown ? (
                            <div key={item.label} className="relative group/sub px-4 py-2 hover:bg-indigo-50 cursor-pointer">
                              <span className="flex items-center justify-between text-sm text-gray-700">
                                {item.label}
                                <ChevronDown className="w-4 h-4 -rotate-90" />
                              </span>
                              <div className="absolute left-full top-0 ml-0 bg-white shadow-xl rounded-lg py-2 min-w-[160px] hidden group-hover/sub:block">
                                {item.subDropdown.map((subItem) => (
                                  <Link
                                    key={subItem.path}
                                    to={subItem.path}
                                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                                  >
                                    {subItem.label}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <Link
                              key={item.path}
                              to={item.path}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                            >
                              {item.label}
                            </Link>
                          )
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive(link.path)
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-700 hover:bg-indigo-50 hover:text-indigo-600'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              ))}
            </nav>

            {/* Login Button */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <Link
                to="/login"
                className="hidden md:inline-flex px-5 py-2.5 bg-orange-500 text-white rounded-full font-medium transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Login
              </Link>
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-6 h-6 text-gray-800" /> : <Menu className="w-6 h-6 text-gray-800" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white border-t shadow-xl">
            <nav className="container mx-auto px-4 py-4 flex flex-col space-y-1">
              {navLinks.map((link) => (
                link.dropdown ? (
                  <div key={link.label}>
                    <div className="px-4 py-3 rounded-lg font-medium text-gray-700">
                      {link.label}
                    </div>
                    <div className="pl-4 space-y-1">
                      {link.dropdown.map((item) => (
                        item.subDropdown ? (
                          <div key={item.label} className="pl-2">
                            <div className="px-4 py-2 text-sm text-gray-600 font-medium">{item.label}</div>
                            {item.subDropdown.map((subItem) => (
                              <Link
                                key={subItem.path}
                                to={subItem.path}
                                onClick={() => setIsMenuOpen(false)}
                                className={`block px-6 py-2 rounded-lg text-sm ${
                                  isActive(subItem.path)
                                    ? 'bg-indigo-600 text-white'
                                    : 'text-gray-600 hover:bg-indigo-50'
                                }`}
                              >
                                {subItem.label}
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMenuOpen(false)}
                            className={`block px-4 py-2 rounded-lg text-sm ${
                              isActive(item.path)
                                ? 'bg-indigo-600 text-white'
                                : 'text-gray-600 hover:bg-indigo-50'
                            }`}
                          >
                            {item.label}
                          </Link>
                        )
                      ))}
                    </div>
                  </div>
                ) : (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`px-4 py-3 rounded-lg font-medium ${
                      isActive(link.path)
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-700 hover:bg-indigo-50'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              ))}
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="mt-3 px-4 py-3 bg-orange-500 text-white rounded-lg font-medium text-center"
              >
                Login
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="pt-0 flex-1" style={{ marginTop: '170px' }}>{children}</main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
            {/* Column 1: College Info */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                {headerFooter.header?.collegeLogo && headerFooter.header.collegeLogo.trim() ? (
                  <img 
                    src={headerFooter.header.collegeLogo.startsWith('http') ? headerFooter.header.collegeLogo : `http://localhost:5000${headerFooter.header.collegeLogo}`} 
                    alt="College Logo" 
                    className="w-16 h-16 rounded-full object-cover" 
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center">
                    <GraduationCap className="w-8 h-8 text-white" />
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-lg">{headerFooter.header?.collegeName || 'Government Arts and Science College'}</h3>
                  <p className="text-xs text-gray-400">{headerFooter.header?.tagline || 'Veerapandi, Theni (Dt)'}</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">
                {headerFooter.footer?.about || 'Committed to providing quality education and fostering academic excellence since 1995.'}
              </p>
              <h4 className="font-bold mb-4 text-indigo-400">Contact Us</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span>{headerFooter.footer?.address || 'Veerapandi, Theni (Dt) - 625534'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <span>{headerFooter.header?.phone || '+91 1234567890'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 flex-shrink-0" />
                  <span>{headerFooter.header?.email || 'info@trinitycollege.edu'}</span>
                </li>
              </ul>
            </div>

            {/* Column 2: Map - Bigger */}
            <a 
              href="https://maps.app.goo.gl/x1MwKWPtt86ZQfWr5?g_st=aw"
              target="_blank"
              rel="noopener noreferrer"
              className="block cursor-pointer group"
            >
              <h4 className="font-bold mb-4 text-indigo-400 text-center group-hover:text-indigo-300">Find Us On Map</h4>
              <div className="block">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3928.5!2d77.25!3d9.92!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sGovernment%20Arts%20and%20Science%20College!5e0!3m2!1sen!2sin!4v1600000000000"
                  width="100%"
                  height="300"
                  style={{ border: 0, borderRadius: '12px' }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-[300px] rounded-xl border border-gray-600 group-hover:border-indigo-400 transition-colors pointer-events-none"
                ></iframe>
              </div>
            </a>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center">
            <p className="text-gray-500 text-sm">&copy; {new Date().getFullYear()} Government Arts and Science College, Veerapandi. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
