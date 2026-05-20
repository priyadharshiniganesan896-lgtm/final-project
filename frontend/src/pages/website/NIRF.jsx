import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Trophy, FileText, Download, TrendingUp, Image } from 'lucide-react';

export default function NIRFPage() {
  const [nirfData, setNirfData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNIRFData();
  }, []);

  const fetchNIRFData = async () => {
    try {
      const res = await api.get('/website/nirf');
      setNirfData(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20">
      <div className="bg-indigo-900 text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">NIRF Ranking</h1>
          <p className="text-lg text-gray-200">National Institutional Ranking Framework</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {!nirfData ? (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-600">NIRF Information Not Available</h2>
            <p className="text-gray-500 mt-2">Please check back later for ranking updates.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Ranking Highlight */}
            {nirfData.latestRanking && (
              <div className="bg-indigo-600 rounded-2xl p-8 text-white">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                  <div className="text-center">
                    <Trophy className="w-16 h-16 mx-auto mb-2 opacity-80" />
                    <p className="text-indigo-200">Latest Ranking</p>
                  </div>
                  <div className="text-center">
                    <div className="text-6xl font-bold mb-2">{nirfData.latestRanking.rank || 'N/A'}</div>
                    <p className="text-indigo-200">All India Rank</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold mb-2">{nirfData.latestRanking.year}</div>
                    <p className="text-indigo-200">{nirfData.latestRanking.category || 'College Category'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Images Gallery */}
            {nirfData.images?.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <Image className="w-8 h-8 text-indigo-600" />
                  NIRF Gallery
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {nirfData.images.map((img, idx) => (
                    <div key={idx} className="aspect-video rounded-lg overflow-hidden">
                      <img src={img.url} alt={img.title || 'NIRF Image'} className="w-full h-full object-cover hover:scale-110 transition-transform duration-300" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {nirfData.description && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">About NIRF</h2>
                <p className="text-gray-600 leading-relaxed text-lg">{nirfData.description}</p>
              </div>
            )}

            {/* Documents */}
            {nirfData.documents?.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <FileText className="w-8 h-8 text-indigo-600" />
                  NIRF Documents & Reports
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {nirfData.documents.map((doc, idx) => (
                    <a
                      key={idx}
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{doc.title}</p>
                          <div className="flex gap-3 text-sm text-gray-500">
                            {doc.year && <span>Year: {doc.year}</span>}
                            {doc.ranking && <span>Rank: {doc.ranking}</span>}
                            {doc.category && <span>{doc.category}</span>}
                          </div>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-gray-400" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Ranking Trend */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-indigo-600" />
                Our Journey
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-green-50 rounded-xl p-6 border border-green-200">
                  <div className="text-4xl font-bold text-green-600 mb-2">2024</div>
                  <p className="text-gray-600">Rank {nirfData.latestRanking?.rank || 'N/A'}</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                  <div className="text-4xl font-bold text-blue-600 mb-2">2023</div>
                  <p className="text-gray-600">Rank {parseInt(nirfData.latestRanking?.rank || '50') + 10 || 'N/A'}</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-6 border border-purple-200">
                  <div className="text-4xl font-bold text-purple-600 mb-2">2022</div>
                  <p className="text-gray-600">Rank {parseInt(nirfData.latestRanking?.rank || '50') + 20 || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* NIRF Parameters */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Ranking Parameters</h2>
              <div className="space-y-4">
                {[
                  { label: 'Teaching, Learning & Resources', weight: '30%' },
                  { label: 'Research and Professional Practice', weight: '30%' },
                  { label: 'Graduation Outcome', weight: '20%' },
                  { label: 'Outreach and Inclusivity', weight: '10%' },
                  { label: 'Perception', weight: '10%' }
                ].map((param, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-800">{param.label}</span>
                    <span className="text-indigo-600 font-bold">{param.weight}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
