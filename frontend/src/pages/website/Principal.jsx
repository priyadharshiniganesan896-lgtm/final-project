import { useState, useEffect } from 'react';
import { Mail, Phone, User, Award, Star, GraduationCap } from 'lucide-react';
import api from '../../services/api';

export default function Principal() {
  const [principal, setPrincipal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrincipal();
  }, []);

  const fetchPrincipal = async () => {
    try {
      const res = await api.get('/website/principal');
      setPrincipal(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!principal) {
    return (
      <div>
        <section className="relative py-32 bg-indigo-900">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Principal's Message</h1>
          </div>
        </section>
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4 text-center">
            <div className="w-24 h-24 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-6">
              <User className="w-12 h-12 text-gray-400" />
            </div>
            <p className="text-gray-600">Principal information will be updated soon.</p>
          </div>
        </section>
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
            <Star className="w-4 h-4 text-yellow-400" /> Leadership
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Principal's Message</h1>
          <p className="text-xl text-white/80">Leadership that inspires excellence</p>
        </div>
      </section>

      {/* Principal Details */}
      <section className="py-20 bg-indigo-50">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="grid lg:grid-cols-5">
              {/* Photo Side */}
              <div className="lg:col-span-2 bg-indigo-600 p-8 lg:p-12 flex flex-col items-center justify-center">
                <div className="relative">
                  <img
                    src={principal.photo || '/tc-header-logo.png'}
                    alt={principal.name}
                    className="w-56 h-56 rounded-full object-cover border-6 border-white/30 shadow-2xl"
                  />
                  <div className="absolute bottom-2 right-2 w-16 h-16 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                    <GraduationCap className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-white text-center mt-6">{principal.name}</h2>
                <p className="text-indigo-200 text-center mt-1">{principal.qualification}</p>
                <div className="mt-4 px-4 py-1 bg-white/20 rounded-full text-white text-sm">
                  Principal
                </div>
              </div>

              {/* Message Side */}
              <div className="lg:col-span-3 p-8 lg:p-12">
                <div className="flex items-center gap-2 text-indigo-600 font-medium mb-4">
                  <Award className="w-5 h-5" />
                  Message from the Principal
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">A Vision for Excellence</h3>
                <div className="prose max-w-none">
                  <p className="text-gray-600 leading-relaxed text-lg whitespace-pre-line">
                    {principal.message || 'Message content will be updated soon.'}
                  </p>
                </div>

                {/* Contact */}
                <div className="mt-10 pt-8 border-t">
                  <h4 className="font-bold text-gray-800 mb-4">Contact Details</h4>
                  <div className="flex flex-wrap gap-4">
                    {principal.email && (
                      <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-4 py-2 rounded-full">
                        <Mail className="w-5 h-5 text-indigo-600" />
                        <span>{principal.email}</span>
                      </div>
                    )}
                    {principal.phone && (
                      <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-4 py-2 rounded-full">
                        <Phone className="w-5 h-5 text-indigo-600" />
                        <span>{principal.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Info Cards */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-8 bg-blue-50 rounded-2xl border border-blue-100">
              <div className="w-16 h-16 mx-auto bg-blue-500 rounded-2xl flex items-center justify-center mb-4">
                <User className="w-8 h-8 text-white" />
              </div>
              <h4 className="font-bold text-gray-800 mb-2">Leadership</h4>
              <p className="text-gray-600 text-sm">
                Providing visionary leadership to shape the future of education
              </p>
            </div>
            <div className="text-center p-8 bg-orange-50 rounded-2xl border border-orange-100">
              <div className="w-16 h-16 mx-auto bg-orange-500 rounded-2xl flex items-center justify-center mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h4 className="font-bold text-gray-800 mb-2">Academic Excellence</h4>
              <p className="text-gray-600 text-sm">
                Committed to achieving the highest standards in academics
              </p>
            </div>
            <div className="text-center p-8 bg-green-50 rounded-2xl border border-green-100">
              <div className="w-16 h-16 mx-auto bg-green-500 rounded-2xl flex items-center justify-center mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h4 className="font-bold text-gray-800 mb-2">Student Welfare</h4>
              <p className="text-gray-600 text-sm">
                Ensuring holistic development and well-being of every student
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
