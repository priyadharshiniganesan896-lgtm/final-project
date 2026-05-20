import { useState, useEffect } from 'react';
import { BookOpen, Users, GraduationCap, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../services/api';

const BACKEND_URL = 'http://localhost:5000';
const DEFAULT_STAFF_IMAGE = '/default-staff.png';

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ug');
  const [expandedDept, setExpandedDept] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [deptRes, staffRes] = await Promise.all([
        api.get('/website/departments'),
        api.get('/website/staff-for-website'),
      ]);
      setDepartments(deptRes.data);
      setStaff(staffRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const ugDepartments = departments.filter(d => d.courseType?.toLowerCase() === 'ug');
  const pgDepartments = departments.filter(d => d.courseType?.toLowerCase() === 'pg');

  const getDepartmentStaff = (branchName) => {
    return staff.filter(s => s.facultyDepartment === branchName);
  };

  const getPhotoUrl = (photo) => {
    if (!photo || photo === '') return DEFAULT_STAFF_IMAGE;
    if (photo.startsWith('http')) return photo;
    const prefix = photo.startsWith('/') ? '' : '/';
    return `${BACKEND_URL}${prefix}${photo}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const displayDepartments = activeTab === 'ug' ? ugDepartments : pgDepartments;

  return (
    <div>
      {/* Hero */}
      <section className="relative py-32 bg-indigo-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')]"></div>
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
            <BookOpen className="w-4 h-4" /> Academic Programs
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Departments</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Explore our diverse range of undergraduate and postgraduate programs
          </p>
        </div>
      </section>

      {/* Tabs */}
      <section className="bg-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-center gap-4 py-4">
            <button
              onClick={() => setActiveTab('ug')}
              className={`px-8 py-4 rounded-2xl font-bold transition-all ${
                activeTab === 'ug'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <GraduationCap className="inline-block w-5 h-5 mr-2" />
              UG Departments
            </button>
            <button
              onClick={() => setActiveTab('pg')}
              className={`px-8 py-4 rounded-2xl font-bold transition-all ${
                activeTab === 'pg'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <GraduationCap className="inline-block w-5 h-5 mr-2" />
              PG Departments
            </button>
          </div>
        </div>
      </section>

      {/* Departments List */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          {displayDepartments.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-6">
                <BookOpen className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-medium text-gray-600">
                No {activeTab.toUpperCase()} departments available
              </h3>
              <p className="text-gray-500 mt-2">Department information will be updated soon.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {displayDepartments.map((dept) => {
                const deptStaff = getDepartmentStaff(dept.branch);
                const isExpanded = expandedDept === dept._id;
                
                return (
                  <div key={dept._id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    {/* Department Header */}
                    <div 
                      className="bg-indigo-600 p-6 cursor-pointer"
                      onClick={() => setExpandedDept(isExpanded ? null : dept._id)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-2xl font-bold text-white">{dept.branch}</h3>
                          <p className="text-indigo-200">{dept.course}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-3xl font-bold text-white">{deptStaff.length}</span>
                          <span className="block text-indigo-200 text-sm">Faculty Members</span>
                        </div>
                      </div>
                    </div>

                    {/* Expandable Content */}
                    {isExpanded && (
                      <div className="p-6">
                        <div className="grid md:grid-cols-2 gap-8">
                          <div>
                            <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                              <BookOpen className="w-5 h-5 text-indigo-600" />
                              Course Details
                            </h4>
                            <div className="space-y-3">
                              <div className="flex justify-between py-2 border-b">
                                <span className="text-gray-600">Course Type</span>
                                <span className="font-medium text-gray-800">{dept.courseType}</span>
                              </div>
                              <div className="flex justify-between py-2 border-b">
                                <span className="text-gray-600">Course Name</span>
                                <span className="font-medium text-gray-800">{dept.course}</span>
                              </div>
                              <div className="flex justify-between py-2 border-b">
                                <span className="text-gray-600">Department Code</span>
                                <span className="font-medium text-gray-800">{dept.departmentCode}</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                              <Users className="w-5 h-5 text-indigo-600" />
                              Faculty
                            </h4>
                            {deptStaff.length === 0 ? (
                              <p className="text-gray-500">Faculty details will be updated soon.</p>
                            ) : (
                              <div className="space-y-3">
                                {deptStaff.slice(0, 4).map((member) => (
                                  <div key={member._id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                                    <img
                                      src={getPhotoUrl(member.photo)}
                                      alt={member.name}
                                      className="w-10 h-10 rounded-full object-cover"
                                    />
                                    <div>
                                      <p className="font-medium text-gray-800 text-sm">{member.name}</p>
                                      <p className="text-xs text-gray-500">{member.designation}</p>
                                    </div>
                                  </div>
                                ))}
                                {deptStaff.length > 4 && (
                                  <p className="text-sm text-indigo-600 font-medium">+{deptStaff.length - 4} more faculty</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Expand indicator */}
                    <div className="bg-gray-50 px-6 py-3 flex items-center justify-center cursor-pointer text-gray-500 hover:text-gray-700">
                      {isExpanded ? (
                        <span className="flex items-center gap-2"><ChevronUp className="w-5 h-5" /> Show Less</span>
                      ) : (
                        <span className="flex items-center gap-2"><ChevronDown className="w-5 h-5" /> View Details</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: BookOpen, label: 'UG Courses', value: ugDepartments.length, color: 'from-blue-500 to-cyan-500' },
              { icon: GraduationCap, label: 'PG Courses', value: pgDepartments.length, color: 'from-purple-500 to-pink-500' },
              { icon: Users, label: 'Total Faculty', value: staff.length, color: 'from-orange-500 to-red-500' },
              { icon: BookOpen, label: 'Total Departments', value: departments.length, color: 'from-green-500 to-teal-500' },
            ].map((stat, idx) => (
              <div key={idx} className={`text-center p-8 bg-gradient-to-br ${stat.color} rounded-2xl text-white shadow-lg`}>
                <stat.icon className="w-10 h-10 mx-auto mb-3 opacity-90" />
                <div className="text-4xl font-bold mb-1">{stat.value}</div>
                <div className="opacity-90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
