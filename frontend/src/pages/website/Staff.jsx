import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, User, Search, Award, ChevronDown, ChevronRight, Users, Building2, BookOpen, X, Filter } from 'lucide-react';
import api from '../../services/api';

const DEFAULT_STAFF_IMAGE = '/default-staff.png';

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [expandedDepts, setExpandedDepts] = useState({});

  useEffect(() => {
    fetchStaff();
    fetchDepartments();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await api.get('/website/staff-for-website');
      setStaff(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/website/academic-departments');
      setDepartments(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const toggleDept = (deptName) => {
    setExpandedDepts(prev => ({
      ...prev,
      [deptName]: !prev[deptName]
    }));
  };

  const departmentStaff = staff.reduce((acc, member) => {
    const dept = member.department || member.facultyDepartment || 'Other';
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push(member);
    return acc;
  }, {});

  const filteredStaff = staff.filter(s => {
    const matchesSearch = s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.designation?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = !selectedDepartment || s.department === selectedDepartment || s.facultyDepartment === selectedDepartment;
    return matchesSearch && matchesDept;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative py-32 bg-indigo-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')]"></div>
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
            <User className="w-4 h-4" /> Our Team
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Faculty & Staff</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Meet our experienced and dedicated team of educators
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar - Department List */}
            <div className="lg:w-80 flex-shrink-0">
              <div className="bg-white rounded-2xl shadow-lg p-4 sticky top-24">
                <div className="flex items-center gap-2 mb-4 pb-4 border-b">
                  <Filter className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-gray-800">Departments</h3>
                </div>
                
                {/* Search */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search staff..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none text-sm"
                  />
                </div>

                {/* All Staff Option */}
                <button
                  onClick={() => setSelectedDepartment(null)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all ${
                    !selectedDepartment 
                      ? 'bg-indigo-600 text-white' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  <span className="font-medium">All Faculty</span>
                  <span className="ml-auto bg-white/20 px-2 py-0.5 rounded-full text-sm">
                    {staff.length}
                  </span>
                </button>

                {/* Department List */}
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {Object.keys(departmentStaff).sort().map((dept) => (
                    <button
                      key={dept}
                      onClick={() => {
                        setSelectedDepartment(dept);
                        toggleDept(dept);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                        selectedDepartment === dept
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Building2 className="w-5 h-5" />
                      <span className="font-medium text-left truncate">{dept}</span>
                      <span className={`ml-auto ${selectedDepartment === dept ? 'bg-white/20' : 'bg-gray-200'} px-2 py-0.5 rounded-full text-sm`}>
                        {departmentStaff[dept].length}
                      </span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${expandedDepts[dept] ? 'rotate-180' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Content - Staff Grid */}
            <div className="flex-1">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800">
                  {selectedDepartment || 'All Faculty'}
                  <span className="ml-2 text-gray-500 font-normal text-base">
                    ({filteredStaff.length} {filteredStaff.length === 1 ? 'member' : 'members'})
                  </span>
                </h2>
              </div>

              {filteredStaff.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-600 mb-2">No staff found</h3>
                  <p className="text-gray-500">No staff members match your search criteria</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredStaff.map((member, idx) => (
                    <Link 
                      key={member._id || idx}
                      to={`/faculty/${member._id}`}
                      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow block"
                    >
                      {/* Header with gradient */}
                      <div className="h-24 bg-indigo-600 relative">
                        <img 
                          src={member.photo 
                            ? (member.photo.startsWith('http') ? member.photo : `http://localhost:5000/${member.photo}`) 
                            : DEFAULT_STAFF_IMAGE} 
                          alt={member.name}
                          className="absolute -bottom-12 left-4 w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg"
                        />
                      </div>
                      
                      {/* Content */}
                      <div className="pt-16 pb-6 px-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-1">{member.name}</h3>
                        <p className="text-indigo-600 font-medium text-sm mb-3">{member.designation}</p>
                        
                        {member.qualification && (
                          <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
                            <Award className="w-4 h-4" />
                            <span>{member.qualification}</span>
                          </div>
                        )}
                        
                        {member.department && (
                          <div className="flex items-center gap-2 text-gray-600 text-sm mb-3">
                            <Building2 className="w-4 h-4" />
                            <span>{member.department}</span>
                          </div>
                        )}
                        
                        <div className="pt-3 border-t border-gray-100 space-y-2">
                          {member.email && (
                            <span 
                              className="flex items-center gap-2 text-gray-600 text-sm hover:text-indigo-600 transition-colors"
                            >
                              <Mail className="w-4 h-4" />
                              <span className="truncate">{member.email}</span>
                            </span>
                          )}
                          {member.phone && (
                            <span 
                              className="flex items-center gap-2 text-gray-600 text-sm hover:text-indigo-600 transition-colors"
                            >
                              <Phone className="w-4 h-4" />
                              <span>{member.phone}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
