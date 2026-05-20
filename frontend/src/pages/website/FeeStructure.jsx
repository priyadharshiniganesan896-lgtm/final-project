import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import { DollarSign, GraduationCap, Building2 } from 'lucide-react';

export default function FeeStructurePage() {
  const [feeStructures, setFeeStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchFeeStructures();
  }, []);

  const fetchFeeStructures = async () => {
    try {
      const res = await api.get('/website/fee-structure');
      setFeeStructures(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStructures = filter === 'all' 
    ? feeStructures 
    : feeStructures.filter(s => s.ugPg === filter);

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
          <h1 className="text-4xl font-bold mb-4">Fee Structure</h1>
          <p className="text-lg text-gray-200">Academic Year {feeStructures[0]?.academicYear || '2025-2026'}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-4 mb-8">
          {['all', 'UG', 'PG'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                filter === type
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border'
              }`}
            >
              {type === 'all' ? 'All Courses' : type}
            </button>
          ))}
        </div>

        {feeStructures.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-600">Fee Structure Not Available</h2>
            <p className="text-gray-500 mt-2">Please contact the college office for fee details.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredStructures.map((structure) => (
              <div key={structure._id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-indigo-600 text-white px-6 py-4">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <Building2 className="w-6 h-6" />
                        <span className="text-lg font-medium">{structure.department}</span>
                      </div>
                      <h2 className="text-2xl font-bold flex items-center gap-3 mt-1">
                        <GraduationCap className="w-8 h-8" />
                        {structure.course}
                      </h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-1 rounded-full text-sm font-medium ${structure.ugPg === 'UG' ? 'bg-blue-500/30' : 'bg-purple-500/30'}`}>
                        {structure.ugPg}
                      </span>
                      <span className="bg-white/20 px-4 py-1 rounded-full text-sm">
                        {structure.academicYear}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  {structure.categories && structure.categories.length > 0 ? (
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-200">
                          <th className="text-left py-3 px-4 text-gray-600 font-semibold">Category</th>
                          <th className="text-left py-3 px-4 text-gray-600 font-semibold">Description</th>
                          <th className="text-right py-3 px-4 text-gray-600 font-semibold">Amount (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {structure.categories?.map((cat, idx) => (
                          <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4 font-medium">{cat.category}</td>
                            <td className="py-3 px-4 text-gray-600">{cat.description || '-'}</td>
                            <td className="py-3 px-4 text-right font-semibold text-indigo-600">
                              ₹{cat.amount?.toLocaleString() || 0}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-50">
                          <td colSpan="2" className="py-4 px-4 text-right font-bold text-lg">Total Fee:</td>
                          <td className="py-4 px-4 text-right font-bold text-2xl text-indigo-600">
                            ₹{structure.total?.toLocaleString() || 0}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-xl font-bold text-indigo-600">Total Fee: ₹{structure.total?.toLocaleString() || 0}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 bg-blue-50 rounded-xl p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Important Notes</h3>
          <ul className="space-y-2 text-gray-600">
            <li>• Fee structure is subject to change as per university guidelines</li>
            <li>• Payment can be made online or at the college fee counter</li>
            <li>• For any queries regarding fee, contact the accounts department</li>
            <li>• Fee once paid is non-refundable</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
