import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, Users, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../services/api';

const BACKEND_URL = 'http://localhost:5000';
const DEFAULT_STAFF_IMAGE = '/default-staff.png';

export default function AcademicDepartment() {
  const { type } = useParams();
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDept, setExpandedDept] = useState(null);

  useEffect(() => {
    fetchData();
  }, [type]);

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

  const typeConfig = {
    arts: {
      title: 'Arts Departments',
      subtitle: 'Explore our Arts and Humanities programs',
      color: 'indigo',
      departments: departments.filter(d => 
        d.courseType?.toLowerCase() === 'arts'
      )
    },
    science: {
      title: 'Science Departments',
      subtitle: 'Explore our Science and Technology programs',
      color: 'emerald',
      departments: departments.filter(d => 
        d.courseType?.toLowerCase() === 'science'
      )
    },
    pg: {
      title: 'Postgraduate Departments',
      subtitle: 'Explore our PG programs',
      color: 'purple',
      departments: departments.filter(d => d.courseType?.toLowerCase() === 'pg')
    }
  };

  const config = typeConfig[type] || typeConfig.arts;
  const filteredDepartments = config.departments.length > 0 
    ? config.departments 
    : departments.filter(d => d.courseType?.toLowerCase() === type);

  const getDepartmentStaff = (branchName) => {
    if (!branchName) return [];
    const branchLower = branchName.toLowerCase();
    return staff.filter(s => {
      const dept = (s.facultyDepartment || s.department || '').toLowerCase();
      return dept.includes(branchLower) || branchLower.includes(dept);
    });
  };

  const generateSlug = (branch) => {
    if (!branch) return '';
    return branch.toLowerCase().replace(/\s+/g, '-');
  };

  const getPhotoUrl = (photo) => {
    if (!photo || photo === '') return DEFAULT_STAFF_IMAGE;
    if (photo.startsWith('http')) return photo;
    const prefix = photo.startsWith('/') ? '' : '/';
    return `${BACKEND_URL}${prefix}${photo}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const colorClasses = {
    indigo: {
      bg: 'bg-indigo-600',
      hover: 'hover:bg-indigo-700',
      text: 'text-indigo-600',
      light: 'bg-indigo-50',
      gradient: 'from-indigo-600 to-indigo-800'
    },
    emerald: {
      bg: 'bg-emerald-600',
      hover: 'hover:bg-emerald-700',
      text: 'text-emerald-600',
      light: 'bg-emerald-50',
      gradient: 'from-emerald-600 to-emerald-800'
    },
    purple: {
      bg: 'bg-purple-600',
      hover: 'hover:bg-purple-700',
      text: 'text-purple-600',
      light: 'bg-purple-50',
      gradient: 'from-purple-600 to-purple-800'
    }
  };

  const colors = colorClasses[config.color] || colorClasses.indigo;

  return (
    <div className="min-h-screen">
      <div className="bg-indigo-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-gray-300 mb-4">
            <Link to="/" className="hover:text-white">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{config.title}</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">{config.title}</h1>
          <p className="text-xl text-gray-200">{config.subtitle}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {Object.entries(typeConfig).map(([key, value]) => (
            <Link
              key={key}
              to={`/academic/${key}`}
              className={`p-6 rounded-2xl text-center transition-all ${
                type === key
                  ? `${value.color === 'indigo' ? 'bg-indigo-600' : value.color === 'emerald' ? 'bg-emerald-600' : 'bg-purple-600'} text-white shadow-lg`
                  : 'bg-white shadow-lg hover:shadow-xl text-gray-700'
              }`}
            >
              <h3 className="font-bold text-lg">{value.title}</h3>
            </Link>
          ))}
        </div>

        {filteredDepartments.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-2xl font-medium text-gray-600">No departments available</h3>
            <p className="text-gray-500 mt-2">Department information will be updated soon.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredDepartments.map((dept) => {
              const deptStaff = getDepartmentStaff(dept.branch);
              const isExpanded = expandedDept === dept._id;
              
              return (
                <div key={dept._id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div 
                    className={`${colors.bg} p-6 cursor-pointer`}
                    onClick={() => setExpandedDept(isExpanded ? null : dept._id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold text-white">{dept.branch}</h3>
                        <p className={`text-${colors.bg.replace('bg-', '')}-200`}>{dept.course}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-3xl font-bold text-white">{deptStaff.length}</span>
                        <span className={`block text-${colors.bg.replace('bg-', '')}-200 text-sm`}>Faculty Members</span>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-6">
                      <div className="grid md:grid-cols-2 gap-8">
                        <div>
                          <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <BookOpen className={`w-5 h-5 ${colors.text}`} />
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
                          <Link
                            to={`/department/${generateSlug(dept.branch)}`}
                            className={`mt-4 inline-block px-4 py-2 ${colors.bg} text-white rounded-lg text-sm font-medium hover:opacity-90`}
                          >
                            View Full Details →
                          </Link>
                        </div>

                        <div>
                          <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Users className={`w-5 h-5 ${colors.text}`} />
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
                                <p className={`text-sm ${colors.text} font-medium`}>+{deptStaff.length - 4} more faculty</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  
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
    </div>
  );
}
