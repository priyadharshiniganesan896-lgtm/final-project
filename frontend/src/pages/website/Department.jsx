import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users, Mail, Phone, Award, BookOpen, GraduationCap, ChevronRight, X, ChevronLeft, Image } from 'lucide-react';
import api from '../../services/api';

const DEFAULT_STAFF_IMAGE = '/default-staff.png';

export default function DepartmentPage() {
  const { deptId } = useParams();
  const [department, setDepartment] = useState(null);
  const [staff, setStaff] = useState([]);
  const [hod, setHod] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('about');
  const [lightboxImages, setLightboxImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);

  const generateSlug = (name) => {
    if (!name) return '';
    return name.toLowerCase().replace(/\s+/g, '-');
  };

  const getDeptInfo = () => {
    if (!department) {
      return { name: deptId?.replace(/-/g, ' ') || 'Department', type: 'Arts', displayName: 'Department' };
    }
    
    const deptName = department.name || department.department_branch || deptId?.replace(/-/g, ' ') || 'Department';
    const deptType = department.type || department.department_type || 'Arts';
    
    return {
      name: deptName,
      type: deptType,
      displayName: department.displayName || `Department of ${deptName}`
    };
  };

  const deptInfo = getDeptInfo();

  useEffect(() => {
    fetchDepartmentDetails();
  }, [deptId]);

  const fetchDepartmentDetails = async () => {
    try {
      const res = await api.get(`/website/department-details/${deptId}`);
      console.log('Department Details Response:', res.data);
      console.log('Gallery Data:', res.data.gallery);
      setDepartment(res.data.department);
      setStaff(res.data.staff);
      setHod(res.data.hod);
      setGallery(res.data.gallery || []);
    } catch (error) {
      console.error('Error fetching department details:', error);
    } finally {
      setLoading(false);
    }
  };

  const openLightbox = (images, index) => {
    setLightboxImages(images);
    setCurrentImageIndex(index);
    setShowLightbox(true);
  };

  const closeLightbox = () => {
    setShowLightbox(false);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + lightboxImages.length) % lightboxImages.length);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % lightboxImages.length);
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath || imagePath === '') return DEFAULT_STAFF_IMAGE;
    if (imagePath.startsWith('http')) return imagePath;
    // Add leading slash if not present
    const path = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    return `http://localhost:5000${path}`;
  };

  const navItems = [
    { id: 'about', label: 'About Department', icon: BookOpen },
    { id: 'staff', label: 'Staff', icon: Users },
    { id: 'gallery', label: 'Department Gallery', icon: Image }
  ];

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'about':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">About Department</h2>
              <p className="text-gray-600 leading-relaxed text-lg">
                {department?.description || `Welcome to the ${deptInfo.displayName}. We are committed to providing quality education and fostering academic excellence in ${deptInfo.name}.`}
              </p>
            </div>

            {department?.overview && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Overview</h3>
                <p className="text-gray-600 leading-relaxed">{department.overview}</p>
              </div>
            )}

            {department?.vision && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Vision</h3>
                <p className="text-gray-600 leading-relaxed">{department.vision}</p>
              </div>
            )}

            {department?.mission && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Mission</h3>
                <p className="text-gray-600 leading-relaxed">{department.mission}</p>
              </div>
            )}
          </div>
        );

      case 'staff':
        return (
          <div className="space-y-6">
            {/* HOD Section */}
            {hod && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Head of Department (HOD)</h2>
                </div>
                <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                  <div className="w-48 h-48 rounded-2xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img 
                      src={getImageUrl(hod.photo)} 
                      alt={hod.faculty_name || hod.name} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        console.error('HOD image failed to load:', hod.photo);
                        e.target.src = DEFAULT_STAFF_IMAGE;
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{hod.faculty_name || hod.name || 'Name Not Available'}</h3>
                    <p className="text-amber-600 font-medium mb-2">{hod.designation || 'Head of Department'}</p>
                    {hod.qualification && (
                      <p className="text-gray-600 mb-2">{hod.qualification}</p>
                    )}
                    {hod.email && (
                      <p className="text-gray-500 flex items-center gap-2 mb-1">
                        <Mail className="w-4 h-4" /> {hod.email}
                      </p>
                    )}
                    {hod.phone && (
                      <p className="text-gray-500 flex items-center gap-2">
                        <Phone className="w-4 h-4" /> {hod.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Staff List */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Staff</h2>
              </div>
              
              {staff.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-medium text-gray-600">Staff information not available</h3>
                  <p className="text-gray-500 mt-2">Please check back later for updates.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {staff.map((member, idx) => (
                    <div key={member._id || idx} className="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-all border border-gray-100 text-center">
                      <div className="w-24 h-24 mx-auto rounded-full bg-gray-200 flex items-center justify-center overflow-hidden mb-4">
                        <img 
                          src={getImageUrl(member.photo)} 
                          alt={member.faculty_name || member.name} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.error('Staff image failed to load:', member.photo);
                            e.target.src = DEFAULT_STAFF_IMAGE;
                          }}
                        />
                      </div>
                      <h3 className="text-lg font-bold text-gray-800">{(member.faculty_name || member.name) || 'Staff Name'}</h3>
                      <p className="text-indigo-600 font-medium text-sm">{member.designation || 'Staff'}</p>
                      {member.qualification && (
                        <p className="text-gray-500 text-sm mt-1">{member.qualification}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 'gallery':
        return (
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-pink-500 flex items-center justify-center">
                <Image className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Department Gallery</h2>
            </div>
            
            {!gallery || gallery.length === 0 ? (
              <div className="text-center py-12">
                <Award className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-600">No gallery images available</h3>
                <p className="text-gray-500 mt-2">Department activities photos will be displayed here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {gallery.map((item, idx) => {
                  const imageUrl = getImageUrl(item.image || item.imageUrl || item.photo);
                  console.log('Gallery item:', item, 'Image URL:', imageUrl);
                  return (
                    <div 
                      key={item._id || idx} 
                      className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:shadow-lg transition-all bg-gray-100"
                      onClick={() => openLightbox(gallery.map(g => g.image || g.imageUrl || g.photo), idx)}
                    >
                      <img 
                        src={imageUrl} 
                        alt={item.title || 'Gallery Image'} 
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                        onError={(e) => {
                          console.error('Image failed to load:', imageUrl);
                          e.target.src = DEFAULT_STAFF_IMAGE;
                        }}
                      />
                      {item.title && (
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-2 text-sm">
                          {item.title}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const getAcademicLink = () => {
    const type = deptInfo.type?.toLowerCase();
    if (type === 'science') {
      return '/academic/science';
    }
    return '/academic/arts';
  };

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Section */}
      <div className="bg-indigo-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-gray-300 mb-4">
            <Link to="/" className="hover:text-white">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to={getAcademicLink()} className="hover:text-white">{deptInfo.type} Department</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{deptInfo.name}</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">{deptInfo.displayName}</h1>
          <p className="text-lg text-gray-200">{deptInfo.type} Department</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-2xl shadow-lg p-4 sticky top-24">
              <nav className="space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                      activeSection === item.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-700 hover:bg-indigo-50 hover:text-indigo-600'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Right Content Area */}
          <div className="lg:w-3/4">
            {renderContent()}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {showLightbox && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center" onClick={closeLightbox}>
          <button className="absolute top-4 right-4 text-white p-2" onClick={closeLightbox}>
            <X className="w-8 h-8" />
          </button>
          <button className="absolute left-4 top-1/2 -translate-y-1/2 text-white p-2" onClick={(e) => { e.stopPropagation(); prevImage(); }}>
            <ChevronLeft className="w-10 h-10" />
          </button>
          <button className="absolute right-4 top-1/2 -translate-y-1/2 text-white p-2" onClick={(e) => { e.stopPropagation(); nextImage(); }}>
            <ChevronRight className="w-10 h-10" />
          </button>
          <div className="max-w-4xl max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
            <img 
              src={getImageUrl(lightboxImages[currentImageIndex])} 
              alt={`Gallery ${currentImageIndex + 1}`}
              className="max-w-full max-h-[70vh] object-contain"
            />
            <div className="text-center mt-4">
              <p className="text-white text-lg">{currentImageIndex + 1} / {lightboxImages.length}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
