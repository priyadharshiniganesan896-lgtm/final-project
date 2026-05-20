import { useState, useEffect } from 'react';
import { Users, ChevronRight, User } from 'lucide-react';
import api from '../../services/api';

const BACKEND_URL = 'http://localhost:5000';

export default function Committee() {
  const [committees, setCommittees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCommittee, setSelectedCommittee] = useState(null);

  useEffect(() => {
    fetchCommittees();
  }, []);

  const fetchCommittees = async () => {
    try {
      const res = await api.get('/website/committees');
      setCommittees(res.data);
      if (res.data.length > 0) {
        setSelectedCommittee(res.data[0]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getPhotoUrl = (photo) => {
    if (!photo) return null;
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

  return (
    <div>
      {/* Hero */}
      <section className="relative py-32 bg-indigo-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')]"></div>
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
            <Users className="w-4 h-4" /> Meet Our Team
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">College Committees</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Dedicated committees working towards institutional excellence
          </p>
        </div>
      </section>

      {/* Committees List */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          {committees.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-6">
                <Users className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-medium text-gray-600">No committees available</h3>
              <p className="text-gray-500 mt-2">Committee information will be updated soon.</p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-4 gap-8">
              {/* Committee List */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden sticky top-24">
                  <div className="p-5 bg-indigo-600 text-white">
                    <h3 className="font-bold text-lg">All Committees</h3>
                    <p className="text-indigo-200 text-sm">{committees.length} committees</p>
                  </div>
                  <div className="divide-y">
                    {committees.map((committee) => (
                      <button
                        key={committee._id}
                        onClick={() => setSelectedCommittee(committee)}
                        className={`w-full text-left p-4 hover:bg-indigo-50 transition-colors flex items-center justify-between ${
                          selectedCommittee?._id === committee._id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-gray-800">{committee.name}</div>
                          <div className="text-sm text-gray-500">{committee.members?.length || 0} members</div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Committee Details */}
              <div className="lg:col-span-3">
                {selectedCommittee && (
                  <div className="bg-white rounded-2xl shadow-lg p-8">
                    <div className="mb-8">
                      <h2 className="text-3xl font-bold text-gray-800 mb-2">{selectedCommittee.name}</h2>
                      <p className="text-gray-600 text-lg">{selectedCommittee.description}</p>
                    </div>

                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-600" />
                      Members ({selectedCommittee.members?.length || 0})
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {selectedCommittee.members?.map((member, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                          {getPhotoUrl(member.photo) ? (
                            <img
                              src={getPhotoUrl(member.photo)}
                              alt={member.name}
                              className="w-16 h-16 rounded-full object-cover border-2 border-indigo-200"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center border-2 border-indigo-200">
                              <User className="w-8 h-8 text-gray-600" />
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-gray-800">{member.name}</div>
                            <div className="text-sm text-orange-600 font-medium">{member.designation}</div>
                            <div className="text-sm text-gray-500">{member.role}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
