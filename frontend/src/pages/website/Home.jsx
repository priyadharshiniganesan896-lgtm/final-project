import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Users, GraduationCap, Building2, LinkIcon, FileText, Award, ArrowRight, Briefcase, ExternalLink, FlaskConical, Wifi, Shield, BookOpen, Sparkles, TrendingUp } from 'lucide-react';
import api from '../../services/api';

const facilities = [
  {
    icon: FlaskConical,
    title: 'Laboratories',
    description: 'State-of-the-art labs for hands-on learning',
    color: 'from-blue-500 to-blue-600',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600'
  },
  {
    icon: Wifi,
    title: 'Wi-Fi Campus',
    description: 'High-speed internet connectivity',
    color: 'from-emerald-500 to-emerald-600',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600'
  },
  {
    icon: Shield,
    title: 'CCTV Security',
    description: '24/7 campus safety monitoring',
    color: 'from-rose-500 to-rose-600',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600'
  },
  {
    icon: BookOpen,
    title: 'Digital Library',
    description: 'Extensive collection of resources',
    color: 'from-purple-500 to-purple-600',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600'
  }
];

function AutoScrollList({ items, isExternal, onItemClick }) {
  const containerRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || items.length === 0) return;

    let scrollPos = 0;
    const speed = 0.5;
    let animationId;

    const animate = () => {
      if (!isPaused) {
        scrollPos += speed;
        if (scrollPos >= container.scrollHeight / 2) {
          scrollPos = 0;
        }
        container.scrollTop = scrollPos;
      }
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [items.length, isPaused]);

  if (items.length === 0) return null;

  return (
    <div
      className="h-[300px] overflow-hidden relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div ref={containerRef} className="h-full overflow-hidden">
        <div className="space-y-2">
          {items.concat(items).map((item, idx) => (
            isExternal ? (
              <a
                key={idx}
                href={item.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 transition-all duration-300 group/item border border-transparent hover:border-emerald-200"
              >
                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center group-hover/item:bg-emerald-200 transition-colors">
                  <ExternalLink className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-gray-700 font-medium group-hover/item:text-emerald-700 truncate flex-1">{item.title}</span>
                <ArrowRight className="w-4 h-4 text-emerald-600 opacity-0 group-hover/item:opacity-100 transition-opacity" />
              </a>
            ) : (
              <Link
                to={`/notification/${item._id}`}
                key={idx}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-300 group/item border border-transparent hover:border-indigo-200"
              >
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center group-hover/item:bg-indigo-200 transition-colors">
                  <FileText className="w-4 h-4 text-indigo-600" />
                </div>
                <span className="text-gray-700 font-medium group-hover/item:text-indigo-700 truncate flex-1">{item.title}</span>
                <ArrowRight className="w-4 h-4 text-indigo-600 opacity-0 group-hover/item:opacity-100 transition-opacity" />
              </Link>
            )
          ))}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white via-white to-transparent pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-white via-white to-transparent pointer-events-none"></div>
    </div>
  );
}

export default function Home() {
  const [stats, setStats] = useState({ students: 0, faculty: 0, departments: 0 });
  const [alumniCount, setAlumniCount] = useState(0);
  const [announcements, setAnnouncements] = useState([]);
  const [instructions, setInstructions] = useState([]);
  const [eLinks, setELinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [countersAnimated, setCountersAnimated] = useState(false);

  const localSliderImages = [
    '/WhatsApp Image 2026-03-08 at 7.05.40 PM (1).jpeg',
    '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg',
    '/WhatsApp Image 2026-03-08 at 7.05.40 PM.jpeg',
    '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg',
    '/WhatsApp Image 2026-03-08 at 7.05.41 PM.jpeg',
    '/WhatsApp Image 2026-03-08 at 7.05.42 PM.jpeg'
  ];

  const sliderImages = localSliderImages;
  const hasSlider = sliderImages.length > 0;

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const statsSection = document.getElementById('stats-section');
      if (statsSection) {
        const rect = statsSection.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.8 && !countersAnimated) {
          setCountersAnimated(true);
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [countersAnimated]);

  useEffect(() => {
    if (sliderImages.length > 1) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [sliderImages.length]);

  const fetchData = async () => {
    try {
      const [websiteDataRes, announcementsRes, alumniRes, eLinksRes, instructionsRes] = await Promise.all([
        api.get('/website/data'),
        api.get('/website/announcements'),
        api.get('/alumni/count'),
        api.get('/elinks'),
        api.get('/website/instructions')
      ]);
      
      setStats(websiteDataRes.data.stats || { students: 0, faculty: 0, departments: 0 });
      setAlumniCount(alumniRes.data.count || 0);
      setAnnouncements(announcementsRes.data || []);
      setInstructions(instructionsRes.data || []);
      setELinks(eLinksRes.data.slice(0, 10) || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + sliderImages.length) % sliderImages.length);
  };

  const sampleELinks = eLinks.length > 0 ? eLinks : [
    { _id: '1', title: 'University Website', linkUrl: 'https://university.edu' },
    { _id: '2', title: 'Scholarship Portal', linkUrl: 'https://scholarship.gov' },
    { _id: '3', title: 'Result Portal', linkUrl: 'https://results.edu' },
    { _id: '4', title: 'Online Admission', linkUrl: 'https://admission.edu' },
    { _id: '5', title: 'E-Learning Platform', linkUrl: 'https://elearn.edu' }
  ];

  const sampleInstructions = instructions.length > 0 ? instructions.slice(0, 5) : [
    { _id: '1', title: 'Student Code of Conduct' },
    { _id: '2', title: 'Examination Guidelines' },
    { _id: '3', title: 'Library Usage Rules' },
    { _id: '4', title: 'Attendance Policy' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Section with Enhanced Design */}
      <section className="relative overflow-hidden">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
            {/* Left Side - Enhanced Image Carousel */}
            <div className="lg:col-span-5">
              {hasSlider ? (
                <div className="relative h-[550px] overflow-hidden rounded-2xl shadow-2xl group">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-10"></div>
                  <img
                    src={sliderImages[currentSlide]}
                    alt={`Slide ${currentSlide + 1}`}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                  />
                  
                  {sliderImages.length > 1 && (
                    <>
                      <button 
                        onClick={prevSlide} 
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/30 hover:bg-white/50 rounded-full backdrop-blur-md transition-all z-20 hover:scale-110"
                      >
                        <ChevronLeft className="w-6 h-6 text-white" />
                      </button>
                      <button 
                        onClick={nextSlide} 
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/30 hover:bg-white/50 rounded-full backdrop-blur-md transition-all z-20 hover:scale-110"
                      >
                        <ChevronRight className="w-6 h-6 text-white" />
                      </button>
                      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                        {sliderImages.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCurrentSlide(idx)}
                            className={`h-2 rounded-full transition-all ${idx === currentSlide ? 'bg-white w-10' : 'bg-white/60 w-2 hover:bg-white/80'}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="relative h-[550px] overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 shadow-2xl">
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50"></div>
                </div>
              )}
            </div>

            {/* Right Side - Modern Notifications Panel */}
            <div className="lg:col-span-2">
              <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl h-[550px] overflow-hidden flex flex-col border border-white/40">
                <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white px-6 py-5 flex-shrink-0 relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                  <div className="relative flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </div>
                    <h3 className="font-bold text-lg">Latest Updates</h3>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-300 scrollbar-track-gray-100">
                  <div className="p-4 space-y-3">
                    {announcements.length > 0 ? (
                      announcements.slice(0, 10).map((item, idx) => (
                        <Link 
                          to={`/notification/${item._id}`}
                          key={item._id || idx} 
                          className={`block border-l-4 p-4 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${
                            idx % 5 === 0 ? 'border-rose-500 bg-gradient-to-r from-rose-50 to-pink-50 hover:from-rose-100 hover:to-pink-100' :
                            idx % 5 === 1 ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100' :
                            idx % 5 === 2 ? 'border-emerald-500 bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100' :
                            idx % 5 === 3 ? 'border-amber-500 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100' :
                            'border-violet-500 bg-gradient-to-r from-violet-50 to-purple-50 hover:from-violet-100 hover:to-purple-100'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <TrendingUp className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                              idx % 5 === 0 ? 'text-rose-600' :
                              idx % 5 === 1 ? 'text-blue-600' :
                              idx % 5 === 2 ? 'text-emerald-600' :
                              idx % 5 === 3 ? 'text-amber-600' :
                              'text-violet-600'
                            }`} />
                            <div className="flex-1">
                              <p className="text-sm font-bold text-gray-800 leading-snug">{item.title}</p>
                              {item.date && <p className="text-xs text-gray-500 mt-1.5 font-medium">{new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>}
                              {item.description && <p className="text-xs text-gray-600 mt-2 line-clamp-2">{item.description}</p>}
                            </div>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <>
                        <div className="border-l-4 border-rose-500 bg-gradient-to-r from-rose-50 to-pink-50 p-4 rounded-xl hover:shadow-lg transition-all cursor-pointer">
                          <p className="text-sm font-bold text-rose-700">Admission Notification 2026</p>
                          <p className="text-xs text-gray-500 mt-1.5 font-medium">10 Jun 2026</p>
                        </div>
                        <div className="border-l-4 border-blue-500 bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-xl hover:shadow-lg transition-all cursor-pointer">
                          <p className="text-sm font-bold text-blue-700">Semester Exam Schedule</p>
                          <p className="text-xs text-gray-500 mt-1.5 font-medium">05 Jun 2026</p>
                        </div>
                        <div className="border-l-4 border-emerald-500 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl hover:shadow-lg transition-all cursor-pointer">
                          <p className="text-sm font-bold text-emerald-700">Scholarship Announcement</p>
                          <p className="text-xs text-gray-500 mt-1.5 font-medium">02 Jun 2026</p>
                        </div>
                        <div className="border-l-4 border-amber-500 bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-xl hover:shadow-lg transition-all cursor-pointer">
                          <p className="text-sm font-bold text-amber-700">Holiday Notice</p>
                          <p className="text-xs text-gray-500 mt-1.5 font-medium">28 May 2026</p>
                        </div>
                        <div className="border-l-4 border-violet-500 bg-gradient-to-r from-violet-50 to-purple-50 p-4 rounded-xl hover:shadow-lg transition-all cursor-pointer">
                          <p className="text-sm font-bold text-violet-700">Placement Drive</p>
                          <p className="text-xs text-gray-500 mt-1.5 font-medium">25 May 2026</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section with Modern Design */}
      <section id="stats-section" className="py-16 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center group">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
                <Users className="w-10 h-10 text-white" />
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                {countersAnimated ? stats.students.toLocaleString() : '0'}+
              </div>
              <div className="text-blue-100 font-medium">Students</div>
            </div>
            <div className="text-center group">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
                <GraduationCap className="w-10 h-10 text-white" />
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                {countersAnimated ? stats.faculty.toLocaleString() : '0'}+
              </div>
              <div className="text-blue-100 font-medium">Faculty Members</div>
            </div>
            <div className="text-center group">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
                <Building2 className="w-10 h-10 text-white" />
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                {countersAnimated ? stats.departments : '0'}+
              </div>
              <div className="text-blue-100 font-medium">Departments</div>
            </div>
            <div className="text-center group">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
                <Award className="w-10 h-10 text-white" />
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                {countersAnimated ? alumniCount.toLocaleString() : '0'}+
              </div>
              <div className="text-blue-100 font-medium">Alumni Network</div>
            </div>
          </div>
        </div>
      </section>

      {/* E-Links & Instructions Section */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Quick Access
            </h2>
            <p className="text-gray-600 text-lg">Important links and guidelines at your fingertips</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* E-Links Card */}
            <div className="group relative bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border border-emerald-100 hover:border-emerald-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full filter blur-3xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-5 relative">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <LinkIcon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">E-Links</h3>
                    <p className="text-emerald-100 text-sm">External Resources</p>
                  </div>
                </div>
              </div>
              <AutoScrollList items={sampleELinks} isExternal={true} />
            </div>

            {/* Instructions Card */}
            <div className="group relative bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border border-indigo-100 hover:border-indigo-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full filter blur-3xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-5 relative">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <FileText className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Instructions</h3>
                    <p className="text-indigo-100 text-sm">Guidelines & Policies</p>
                  </div>
                </div>
              </div>
              <AutoScrollList items={sampleInstructions} isExternal={false} />
            </div>
          </div>
        </div>
      </section>

      {/* Facilities Section with Modern Cards */}
      <section className="py-20 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-blue-50 opacity-50"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
              World-Class Facilities
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Empowering students with modern infrastructure and resources for holistic development</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {facilities.map((facility, index) => (
              <div 
                key={index} 
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 text-center border border-gray-100 hover:border-transparent hover:-translate-y-2 relative overflow-hidden"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${facility.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                <div className={`w-20 h-20 ${facility.iconBg} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 relative z-10`}>
                  <facility.icon className={`w-10 h-10 ${facility.iconColor}`} />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3 relative z-10">{facility.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed relative z-10">{facility.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Alumni Section with Modern Design */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-30">
          <div className="absolute top-20 left-20 w-72 h-72 bg-indigo-300 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-72 h-72 bg-purple-300 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
            <div className="space-y-6">
              <div className="inline-block">
                <span className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold">Join Our Community</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-800 leading-tight">
                Connect with Our <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Alumni Network</span>
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed">
                Stay connected with your alma mater and fellow graduates. Share your success story, mentor students, and be part of our growing community.
              </p>
              <div className="space-y-4 pt-4">
                <div className="flex items-center gap-4 text-gray-700 group">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-medium">{alumniCount.toLocaleString()}+ alumni worldwide</span>
                </div>
                <div className="flex items-center gap-4 text-gray-700 group">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-medium">Exclusive networking opportunities</span>
                </div>
                <div className="flex items-center gap-4 text-gray-700 group">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-medium">Career guidance & mentorship</span>
                </div>
              </div>
            </div>
            
            <div className="grid gap-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/40 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Alumni Registration</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">Register yourself as an alumni and stay connected with your college community.</p>
                <Link 
                  to="/alumni" 
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  Register Now <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
              
              <Link 
                to="/gallery" 
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/40 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 group"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Photo Gallery</h3>
                <p className="text-gray-600 mb-4 leading-relaxed">Explore memorable moments and events</p>
                <span className="inline-flex items-center gap-2 text-purple-600 font-semibold group-hover:gap-3 transition-all">
                  View Gallery <ArrowRight className="w-5 h-5" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
