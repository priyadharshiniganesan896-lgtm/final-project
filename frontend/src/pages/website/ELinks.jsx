import { useState, useEffect, useRef } from 'react';
import { ExternalLink, Link as LinkIcon, FileText } from 'lucide-react';
import api from '../../services/api';

export default function ELinks() {
  const [eLinks, setELinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    fetchELinks();
  }, []);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    const scrollContent = () => {
      if (scrollContainer.scrollTop >= scrollContainer.scrollHeight - scrollContainer.clientHeight) {
        scrollContainer.scrollTop = 0;
      } else {
        scrollContainer.scrollTop += 1;
      }
    };

    const interval = setInterval(scrollContent, 50);
    return () => clearInterval(interval);
  }, []);

  const fetchELinks = async () => {
    try {
      const res = await api.get('/elinks');
      setELinks(res.data);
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

  return (
    <div className="h-[calc(100vh-210px)] overflow-hidden">
      {/* E-Links Section */}
      <div ref={scrollRef} className="container mx-auto px-4 py-6 h-full overflow-y-auto" style={{ scrollBehavior: 'smooth' }}>
        {eLinks.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <LinkIcon className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No E-Links Available</h3>
            <p className="text-gray-500">Check back later for important links and resources.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[200px]">
            {eLinks.map((link, index) => (
              <div
                key={link._id || index}
                className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow p-6 border border-gray-100"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-indigo-500 rounded-lg flex items-center justify-center">
                    <LinkIcon className="w-6 h-6 text-white" />
                  </div>
                  <a
                    href={link.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Open Link"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </div>
                
                <h3 className="text-lg font-bold text-gray-800 mb-2">{link.title}</h3>
                
                {link.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{link.description}</p>
                )}
                
                <a
                  href={link.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-indigo-600 font-medium hover:text-indigo-800 transition-colors"
                >
                  Visit Link <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
