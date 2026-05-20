import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { Users, FileText, Download, Shield } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';
const DEFAULT_STAFF_IMAGE = '/default-staff.png';

export default function IQACPage() {
  const { type } = useParams();
  const [iqacData, setIqacData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIQACData();
  }, [type]);

  const fetchIQACData = async () => {
    try {
      const queryType = type === 'aishe-members' ? 'aishe_members' : type;
      const res = await api.get(`/website/iqac${queryType ? `?type=${queryType}` : ''}`);
      setIqacData(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getPhotoUrl = (photo) => {
    if (!photo || photo === '') return DEFAULT_STAFF_IMAGE;
    if (photo.startsWith('http')) return photo;
    const prefix = photo.startsWith('/') ? '' : '/';
    return `${BACKEND_URL}${prefix}${photo}`;
  };

  const getPageTitle = () => {
    switch(type) {
      case 'members': return 'IQAC Members';
      case 'aishe': return 'AISHE';
      case 'aishe-members': return 'AISHE Members';
      case 'rusa': return 'RUSA';
      default: return 'IQAC';
    }
  };

  const getPageDescription = () => {
    switch(type) {
      case 'members': return 'Internal Quality Assurance Cell Members';
      case 'aishe': return 'All India Survey on Higher Education';
      case 'aishe-members': return 'AISHE Committee Members';
      case 'rusa': return 'Rashtriya Uchchatar Shiksha Abhiyan';
      default: return 'Quality Assurance and Accreditation';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const currentData = iqacData.find(d => d.type === (type === 'aishe-members' ? 'aishe_members' : type)) || iqacData[0];

  return (
    <div className="min-h-screen pt-20">
      <div className="bg-indigo-900 text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">{getPageTitle()}</h1>
          <p className="text-lg text-gray-200">{getPageDescription()}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { path: '/iqac/members', label: 'IQAC Members', icon: Users },
            { path: '/iqac/aishe', label: 'AISHE', icon: FileText },
            { path: '/iqac/aishe-members', label: 'AISHE Members', icon: Users },
            { path: '/iqac/rusa', label: 'RUSA', icon: Shield }
          ].map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow ${
                type === item.path.split('/')[2] ? 'ring-2 ring-indigo-600' : ''
              }`}
            >
              <item.icon className="w-8 h-8 mx-auto mb-2 text-indigo-600" />
              <span className="font-medium text-gray-800">{item.label}</span>
            </Link>
          ))}
        </div>

        {!currentData ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-600">Information Not Available</h2>
            <p className="text-gray-500 mt-2">Please check back later.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Description */}
            {currentData.description && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">About</h2>
                <p className="text-gray-600 leading-relaxed text-lg">{currentData.description}</p>
              </div>
            )}

            {/* Members */}
            {currentData.members?.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <Users className="w-8 h-8 text-indigo-600" />
                  Members
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentData.members.map((member, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-xl p-6 text-center">
                      <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-indigo-600 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
                        <img src={getPhotoUrl(member.photo)} alt={member.name} className="w-full h-full rounded-full object-cover" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-800">{member.name}</h3>
                      <p className="text-indigo-600 font-medium">{member.designation}</p>
                      {member.role && <p className="text-gray-500 text-sm">{member.role}</p>}
                      <div className="mt-3 space-y-1 text-sm text-gray-600">
                        {member.email && <p>{member.email}</p>}
                        {member.phone && <p>{member.phone}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Documents */}
            {currentData.documents?.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <FileText className="w-8 h-8 text-indigo-600" />
                  Documents
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentData.documents.map((doc, idx) => (
                    <a
                      key={idx}
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{doc.title}</p>
                          {doc.year && <p className="text-sm text-gray-500">Year: {doc.year}</p>}
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-gray-400" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
