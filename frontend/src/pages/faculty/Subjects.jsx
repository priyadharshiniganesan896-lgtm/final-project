import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, BookOpen, Edit2 } from 'lucide-react';
import { patterns, messages } from '../../utils/validation';

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [courseType, setCourseType] = useState('UG');
  const [year, setYear] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ subjectCode: '', subjectName: '' });
  const [errors, setErrors] = useState({});

  const validateField = (name, value) => {
    if (name === 'subjectCode' && value && !patterns.subjectCode.test(value)) {
      return messages.subjectCode;
    }
    if (name === 'subjectName' && value && !patterns.alphanumeric.test(value)) {
      return messages.alphanumeric;
    }
    return '';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  const maxYears = courseType === 'UG' ? 3 : 2;

  useEffect(() => {
    if (year > maxYears) setYear(1);
    fetchSubjects();
  }, [courseType, year]);

  const fetchSubjects = async () => {
    try {
      const { data } = await api.get('/subjects', { params: { courseType, year } });
      setSubjects(data);
    } catch (error) {
      toast.error('Failed to fetch subjects');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/subjects/${editId}`, formData);
        toast.success('Subject updated');
      } else {
        await api.post('/subjects', { ...formData, courseType, year });
        toast.success('Subject created');
      }
      setShowModal(false);
      setEditMode(false);
      setEditId(null);
      setFormData({ subjectCode: '', subjectName: '' });
      fetchSubjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save subject');
    }
  };

  const handleEdit = (subject) => {
    setEditMode(true);
    setEditId(subject._id);
    setFormData({ subjectCode: subject.subjectCode, subjectName: subject.subjectName });
    setShowModal(true);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Subjects Management</h1>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div 
            onClick={() => setCourseType('UG')} 
            className={`card cursor-pointer transition-all ${courseType === 'UG' ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xl scale-105' : 'hover:shadow-lg'}`}
          >
            <h2 className="text-2xl font-bold">UG (Under Graduate)</h2>
            <p className={`text-sm mt-2 ${courseType === 'UG' ? 'text-blue-100' : 'text-gray-600'}`}>3 Years Program</p>
          </div>
          <div 
            onClick={() => setCourseType('PG')} 
            className={`card cursor-pointer transition-all ${courseType === 'PG' ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-xl scale-105' : 'hover:shadow-lg'}`}
          >
            <h2 className="text-2xl font-bold">PG (Post Graduate)</h2>
            <p className={`text-sm mt-2 ${courseType === 'PG' ? 'text-purple-100' : 'text-gray-600'}`}>2 Years Program</p>
          </div>
        </div>

        <div className="flex gap-3">
          {Array.from({ length: maxYears }, (_, i) => i + 1).map(y => (
            <button 
              key={y} 
              onClick={() => setYear(y)} 
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                year === y 
                  ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Year {y}
            </button>
          ))}
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{courseType} - Year {year}</h2>
              <p className="text-sm text-gray-600 mt-1">{subjects.length} subjects available</p>
            </div>
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" /> Add Subject
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">S.No</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Subject Code</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Subject Name</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {subjects.length > 0 ? (
                  subjects.map((subject, index) => (
                    <tr key={subject._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-800">{index + 1}</td>
                      <td className="px-6 py-4 font-semibold text-blue-600">{subject.subjectCode}</td>
                      <td className="px-6 py-4 text-gray-800">{subject.subjectName}</td>
                      <td className="px-6 py-4">
                        <button onClick={() => handleEdit(subject)} className="text-blue-600 hover:text-blue-800">
                          <Edit2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                      No subjects found. Click "Add Subject" to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">{editMode ? 'Edit Subject' : 'Add New Subject'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject Code</label>
                  <input 
                    type="text" 
                    name="subjectCode"
                    placeholder="e.g., CS101" 
                    value={formData.subjectCode} 
                    onChange={handleInputChange} 
                    className="input-field" 
                    required 
                    disabled={editMode}
                  />
                  {errors.subjectCode && <p className="text-red-500 text-xs mt-1">{errors.subjectCode}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject Name</label>
                  <input 
                    type="text" 
                    name="subjectName"
                    placeholder="e.g., Computer Science" 
                    value={formData.subjectName} 
                    onChange={handleInputChange} 
                    className="input-field" 
                    required 
                  />
                  {errors.subjectName && <p className="text-red-500 text-xs mt-1">{errors.subjectName}</p>}
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="submit" className="btn-primary flex-1">{editMode ? 'Update' : 'Save'} Subject</button>
                  <button type="button" onClick={() => { setShowModal(false); setEditMode(false); setEditId(null); setFormData({ subjectCode: '', subjectName: '' }); }} className="btn-secondary flex-1">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
