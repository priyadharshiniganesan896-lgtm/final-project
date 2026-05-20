import { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Building2 } from 'lucide-react';
import api from '../../services/api';

export default function Contact() {
  const [headerFooter, setHeaderFooter] = useState({
    header: { phone: '+91 1234567890', email: 'info@trinitycollege.edu' },
    footer: { address: 'Veerapandi, Theni (Dt) - 625534' }
  });
  const [officeData, setOfficeData] = useState(null);

  useEffect(() => {
    fetchHeaderFooter();
    fetchOfficeData();
  }, []);

  const fetchOfficeData = async () => {
    try {
      const res = await api.get('/website/office');
      if (res.data && res.data.sections) {
        setOfficeData(res.data.sections);
      }
    } catch (error) {
      console.error('Failed to fetch office data');
    }
  };

  const fetchHeaderFooter = async () => {
    try {
      const res = await api.get('/website/header-footer');
      if (res.data) {
        setHeaderFooter({
          header: { phone: '+91 1234567890', email: 'info@trinitycollege.edu', ...res.data.header },
          footer: { address: 'Veerapandi, Theni (Dt) - 625534', ...res.data.footer }
        });
      }
    } catch (error) {
      console.error('Failed to fetch header-footer');
    }
  };

  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <section className="relative py-32 bg-indigo-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')]"></div>
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
            <Building2 className="w-4 h-4" /> Contact Us
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Get in Touch</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            We are here to help. Reach out to us for any queries or assistance
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Phone */}
              <div className="bg-gray-50 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
                <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                  <Phone className="w-7 h-7 text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Phone</h3>
                <p className="text-gray-600">
                  {headerFooter.header?.phone || '+91 1234567890'}
                </p>
              </div>

              {/* Email */}
              <div className="bg-gray-50 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
                <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                  <Mail className="w-7 h-7 text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Email</h3>
                <p className="text-gray-600">
                  {headerFooter.header?.email || 'info@trinitycollege.edu'}
                </p>
              </div>

              {/* Address */}
              <div className="bg-gray-50 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow md:col-span-2">
                <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                  <MapPin className="w-7 h-7 text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Address</h3>
                <p className="text-gray-600">
                  {headerFooter.footer?.address || 'Veerapandi, Theni (Dt) - 625534'}
                </p>
              </div>
            </div>

            {/* Office Hours */}
            <div className="mt-12 bg-indigo-50 p-8 rounded-2xl">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Office Hours</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-600">
                <div>
                  <p className="font-medium">Monday - Friday</p>
                  <p>{officeData?.officeHours?.mondayFriday || '9:00 AM - 5:00 PM'}</p>
                </div>
                <div>
                  <p className="font-medium">Saturday</p>
                  <p>{officeData?.officeHours?.saturday || '9:00 AM - 1:00 PM'}</p>
                </div>
                <div>
                  <p className="font-medium">Sunday</p>
                  <p>{officeData?.officeHours?.sunday || 'Closed'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
