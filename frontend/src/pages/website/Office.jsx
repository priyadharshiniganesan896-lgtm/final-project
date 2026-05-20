import { useState, useEffect } from 'react';
import { Building2, Phone, Mail, Clock, MapPin, User } from 'lucide-react';
import api from '../../services/api';

export default function Office() {
  const [loading, setLoading] = useState(true);
  const [officeData, setOfficeData] = useState(null);
  const [officeMembers, setOfficeMembers] = useState([]);

  useEffect(() => {
    fetchOfficeData();
    fetchOfficeMembers();
  }, []);

  const fetchOfficeData = async () => {
    try {
      const res = await api.get('/website/office');
      setOfficeData(res.data.sections);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOfficeMembers = async () => {
    try {
      const res = await api.get('/website/office-members');
      setOfficeMembers(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <section className="relative py-32 bg-indigo-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')]"></div>
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
            <Building2 className="w-4 h-4" /> Administration
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">College Office</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Contact our administrative office for any queries or assistance
          </p>
        </div>
      </section>

      {/* Office Members */}
      {officeMembers.length > 0 && (
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 text-center">Office Members</h2>
            <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
              Meet our dedicated administrative staff who are here to help you
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {officeMembers.map((member) => (
                <div key={member._id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="relative">
                    {member.photo ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                        <User className="w-20 h-20 text-indigo-300" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">{member.name}</h3>
                    <p className="text-indigo-600 font-medium text-sm mb-3">{member.designation}</p>
                    <div className="space-y-2 border-t pt-3">
                      {member.phone_number && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                          <span>{member.phone_number}</span>
                        </div>
                      )}
                      {member.email && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                          <span className="truncate">{member.email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Office Information */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Office Hours</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-indigo-600" />
                    <div>
                      <p className="font-medium text-gray-800">Monday - Friday</p>
                      <p className="text-gray-500">{officeData?.officeHours?.mondayFriday || '10:00 AM - 5:00 PM'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-indigo-600" />
                    <div>
                      <p className="font-medium text-gray-800">Saturday</p>
                      <p className="text-gray-500">{officeData?.officeHours?.saturday || '10:00 AM - 1:00 PM'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-medium text-gray-800">Sunday</p>
                      <p className="text-gray-500">{officeData?.officeHours?.sunday || 'Closed'}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-indigo-600" />
                    <div>
                      <p className="font-medium text-gray-800">Location</p>
                      <p className="text-gray-500">{officeData?.contact?.location || 'Admin Block, Ground Floor'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-indigo-600" />
                    <div>
                      <p className="font-medium text-gray-800">Phone</p>
                      <p className="text-gray-500">{officeData?.contact?.phone || '+91 9488052017'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-indigo-600" />
                    <div>
                      <p className="font-medium text-gray-800">Email</p>
                      <p className="text-gray-500">{officeData?.contact?.email || 'gascvrp@gmail.com'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-indigo-600 rounded-2xl p-8 text-white mt-8">
              <h2 className="text-2xl font-bold mb-4">General Inquiries</h2>
              <p className="text-indigo-100 mb-4">
                For admissions, fees, certificates, or any other administrative queries, please contact during office hours.
              </p>
              <div className="flex flex-wrap gap-4">
                <a href={`tel:${officeData?.contact?.phone || '+911234567890'}`} className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
                  <Phone className="w-4 h-4" /> Call Now
                </a>
                <a href={`mailto:${officeData?.contact?.email || 'office@trinitycollege.edu'}`} className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
                  <Mail className="w-4 h-4" /> Send Email
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
