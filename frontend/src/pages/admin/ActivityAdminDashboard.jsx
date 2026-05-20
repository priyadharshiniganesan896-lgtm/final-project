import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Camera, Calendar, Users, FileText, Printer } from 'lucide-react';

export default function ActivityAdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({});
  const [editingItem, setEditingItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [students, setStudents] = useState([]);
  const [studentFilters, setStudentFilters] = useState({ academicYear: '', department: '', searchName: '' });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (activeTab === 'students') {
      fetchStudents();
    }
  }, [activeTab, studentFilters]);

  const fetchDashboardData = async () => {
    try {
      const { data } = await api.get('/activity-groups/my/dashboard');
      setDashboardData(data);
      if(data?.activityGroup?.about) {
        setFormData({
          aboutUs: data.activityGroup.about.description || '',
          mission: data.activityGroup.about.mission || '',
          vision: data.activityGroup.about.vision || '',
          objective: data.activityGroup.about.objective || ''
        });
      }
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const query = new URLSearchParams(studentFilters).toString();
      const { data } = await api.get(`/activity-groups/my/students?${query}`);
      setStudents(data);
    } catch (error) {
      toast.error('Failed to load students');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'about', label: 'About Us', icon: FileText },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'gallery', label: 'Gallery', icon: Camera },
    { id: 'students', label: 'Students', icon: Users }
  ];

  if (loading) return <Layout><div className="text-center py-10">Loading...</div></Layout>;
  if (!dashboardData?.activityGroup) return <Layout><div className="text-center py-10">No assigned Activity Group found.</div></Layout>;

  const { activityGroup } = dashboardData;

  const handleSaveAbout = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/activity-groups/my/about`, {
        about: {
          description: formData.aboutUs,
          mission: formData.mission,
          vision: formData.vision,
          objective: formData.objective
        }
      });
      toast.success('About details saved successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleMultiFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const formDataUpload = new FormData();
        formDataUpload.append('image', file);
        const res = await api.post('/upload', formDataUpload);
        uploadedUrls.push(`/uploads/${res.data.filename}`);
      }
      
      setFormData({ ...formData, images: [...(formData.images || []), ...uploadedUrls] });
      toast.success(`${files.length} images uploaded successfully`);
    } catch (error) {
      toast.error('Failed to upload some images');
    } finally {
      setUploading(false);
    }
  };

  const openModal = (type) => {
    setEditingItem({ type });
    if (type === 'event') setFormData({ title: '', description: '', eventDate: '' });
    if (type === 'gallery') setFormData({ title: '', description: '', images: [] });
    if (type === 'student') setFormData({ academicYearOfJoining: '', registerNumber: '', name: '', department: '', yearOfStudy: '' });
    setShowModal(true);
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/activity-groups/my/events', formData);
      toast.success('Event added');
      setShowModal(false);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to add event');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!confirm('Delete this event?')) return;
    try {
      await api.delete(`/activity-groups/my/events/${id}`);
      toast.success('Event deleted');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const handleAddGallery = async (e) => {
    e.preventDefault();
    try {
      if (formData.images && formData.images.length > 0) {
        for (const imgUrl of formData.images) {
          await api.post('/activity-groups/my/gallery', { title: formData.title, image: imgUrl });
        }
      }
      toast.success('Images added to gallery');
      setShowModal(false);
      fetchDashboardData();
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to add images';
      toast.error(errorMsg);
      console.error('Add Images Error:', error);
    }
  };

  const handleDeleteGallery = async (id) => {
    if (!confirm('Delete this image?')) return;
    try {
      await api.delete(`/activity-groups/my/gallery/${id}`);
      toast.success('Image deleted');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete image');
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/activity-groups/my/students', formData);
      toast.success('Student added');
      setShowModal(false);
      fetchStudents();
      fetchDashboardData(); // to update counts
    } catch (error) {
      toast.error('Failed to add student');
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!confirm('Delete this student?')) return;
    try {
      await api.delete(`/activity-groups/my/students/${id}`);
      toast.success('Student deleted');
      fetchStudents();
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete student');
    }
  };

  const handlePrintStudents = () => {
    window.print();
  };

  const getUploadImageUrl = (value) => {
    if (!value) return null;
    if (value.startsWith('http://') || value.startsWith('https://')) return value;
    const clean = value.replace(/\\/g, '/').replace(/^\/+/, '');
    const path = clean.startsWith('uploads/') ? clean : `uploads/${clean}`;
    return `http://localhost:5000/${path}`;
  };

  return (
    <Layout>
      <div className="space-y-6 print:space-y-0">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 print:border-none print:shadow-none print:p-0">
          <h1 className="text-3xl font-bold text-gray-800">{activityGroup.name} Dashboard</h1>
          <p className="text-gray-600 mt-2 print:hidden">{activityGroup.description}</p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 print:hidden">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'bg-white text-gray-700 hover:bg-gray-100 border'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 print:hidden">
             <div className="card bg-blue-50 border-blue-100">
                <h3 className="text-blue-600 font-semibold mb-2">Total Events</h3>
                <p className="text-3xl font-bold text-blue-900">{activityGroup.events?.length || 0}</p>
             </div>
             <div className="card bg-green-50 border-green-100">
                <h3 className="text-green-600 font-semibold mb-2">Total Media</h3>
                <p className="text-3xl font-bold text-green-900">{activityGroup.gallery?.length || 0}</p>
             </div>
             <div className="card bg-purple-50 border-purple-100">
                <h3 className="text-purple-600 font-semibold mb-2">Enrolled Students</h3>
                <p className="text-3xl font-bold text-purple-900">{dashboardData.studentsCount || 0}</p>
             </div>
          </div>
        )}

        {/* About Tab */}
        {activeTab === 'about' && (
          <div className="card space-y-4 print:hidden">
            <h2 className="text-xl font-bold">About {activityGroup.name}</h2>
            <form onSubmit={handleSaveAbout} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">About Us</label>
                <textarea
                  value={formData.aboutUs || ''}
                  onChange={(e) => setFormData({ ...formData, aboutUs: e.target.value })}
                  className="input-field h-32"
                  placeholder="Describe the activity..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mission</label>
                <textarea
                  value={formData.mission || ''}
                  onChange={(e) => setFormData({ ...formData, mission: e.target.value })}
                  className="input-field h-24"
                  placeholder="State the mission..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vision</label>
                <textarea
                  value={formData.vision || ''}
                  onChange={(e) => setFormData({ ...formData, vision: e.target.value })}
                  className="input-field h-24"
                  placeholder="State the vision..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Objective</label>
                <textarea
                  value={formData.objective || ''}
                  onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                  className="input-field h-24"
                  placeholder="State the primary objectives..."
                />
              </div>
              <div>
                <button type="submit" className="btn-primary w-48">Save Details</button>
              </div>
            </form>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="card space-y-4 print:hidden">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Events</h2>
              <button onClick={() => openModal('event')} className="btn-primary">Add Event</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left">Title</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activityGroup?.events?.map((event) => (
                    <tr key={event._id} className="border-b">
                      <td className="px-4 py-3">{event.title}</td>
                      <td className="px-4 py-3">{new Date(event.eventDate || event.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm">{event.description?.substring(0, 80)}...</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleDeleteEvent(event._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!activityGroup?.events || activityGroup.events.length === 0) && (
                <p className="text-center py-8 text-gray-500">No events found. Add your first event!</p>
              )}
            </div>
          </div>
        )}

        {/* Gallery Tab */}
        {activeTab === 'gallery' && (
          <div className="card space-y-4 print:hidden">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Gallery</h2>
              <button onClick={() => openModal('gallery')} className="btn-primary">Add Image</button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mt-4">
              {activityGroup?.gallery?.map((item) => (
                <div key={item._id} className="relative group rounded-lg overflow-hidden border shadow-sm">
                  <img src={getUploadImageUrl(item.image)} alt={item.title} className="w-full h-32 object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button onClick={() => handleDeleteGallery(item._id)} className="text-white hover:text-red-400 font-medium">Delete</button>
                  </div>
                </div>
              ))}
            </div>
            {(!activityGroup?.gallery || activityGroup.gallery.length === 0) && (
              <p className="text-center py-8 text-gray-500">No images yet. Add to your gallery!</p>
            )}
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="card space-y-4 print:border-none print:shadow-none print:p-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
              <h2 className="text-xl font-bold">Enrolled Students</h2>
              <div className="flex gap-2">
                <button onClick={handlePrintStudents} className="btn-secondary flex items-center gap-2">
                  <Printer className="w-4 h-4" /> Print List
                </button>
                <button onClick={() => openModal('student')} className="btn-primary">Add Student</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden pb-4 border-b">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search Name</label>
                <input 
                  type="text" 
                  value={studentFilters.searchName} 
                  onChange={(e) => setStudentFilters({...studentFilters, searchName: e.target.value})} 
                  className="input-field" 
                  placeholder="Filter by name..." 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
                <input 
                  type="text" 
                  value={studentFilters.academicYear} 
                  onChange={(e) => setStudentFilters({...studentFilters, academicYear: e.target.value})} 
                  className="input-field" 
                  placeholder="e.g. 2023-2024" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input 
                  type="text" 
                  value={studentFilters.department} 
                  onChange={(e) => setStudentFilters({...studentFilters, department: e.target.value})} 
                  className="input-field" 
                  placeholder="Filter by dept..." 
                />
              </div>
            </div>

            {/* Print Friendly Header */}
            <div className="hidden print:block text-center mb-6">
              <h1 className="text-2xl font-bold uppercase">{activityGroup.name}</h1>
              <h2 className="text-xl mt-2 font-semibold">Enrolled Students List</h2>
              {studentFilters.academicYear && <p className="mt-1">Academic Year: {studentFilters.academicYear}</p>}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm print:text-base print:border print:border-collapse">
                <thead>
                  <tr className="bg-gray-100 print:bg-gray-200">
                    <th className="px-4 py-3 text-left print:border print:p-2">S.No</th>
                    <th className="px-4 py-3 text-left print:border print:p-2">Register No</th>
                    <th className="px-4 py-3 text-left print:border print:p-2">Name</th>
                    <th className="px-4 py-3 text-left print:border print:p-2">Department</th>
                    <th className="px-4 py-3 text-left print:border print:p-2">Year</th>
                    <th className="px-4 py-3 text-left print:border print:p-2">Batch</th>
                    <th className="px-4 py-3 text-left print:hidden">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, index) => (
                    <tr key={student._id} className="border-b print:border">
                      <td className="px-4 py-3 print:px-2 print:py-1 print:border">{index + 1}</td>
                      <td className="px-4 py-3 font-medium print:px-2 print:py-1 print:border">{student.registerNumber}</td>
                      <td className="px-4 py-3 print:px-2 print:py-1 print:border">{student.name}</td>
                      <td className="px-4 py-3 print:px-2 print:py-1 print:border">{student.department}</td>
                      <td className="px-4 py-3 print:px-2 print:py-1 print:border">{student.yearOfStudy}</td>
                      <td className="px-4 py-3 print:px-2 print:py-1 print:border">{student.academicYearOfJoining}</td>
                      <td className="px-4 py-3 print:hidden">
                        <button onClick={() => handleDeleteStudent(student._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {students.length === 0 && (
                <p className="text-center py-8 text-gray-500 print:hidden">No students match your criteria.</p>
              )}
            </div>
            
            {/* Print styles block to refine the printed page */}
            <style dangerouslySetInnerHTML={{__html: `
              @media print {
                body { margin: 0; padding: 20px; font-family: 'Times New Roman', serif; }
                .layout-sidebar, .layout-header { display: none !important; }
                .print\\:hidden { display: none !important; }
                .print\\:block { display: block !important; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #000 !important; padding: 8px !important; text-align: left; }
                th { background-color: #f3f4f6 !important; -webkit-print-color-adjust: exact; }
                h1 { color: #000; }
                main { margin: 0 !important; padding: 0 !important; }
              }
            `}} />
          </div>
        )}

        {/* Modal Logic */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 print:hidden">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
              <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
                <h3 className="text-lg font-bold">
                  {editingItem.type === 'event' && 'Add Event'}
                  {editingItem.type === 'gallery' && 'Add Gallery Image'}
                  {editingItem.type === 'student' && 'Add Student Record'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">✕</button>
              </div>
              <div className="p-6">
                
                {/* Event Form */}
                {editingItem.type === 'event' && (
                  <form onSubmit={handleAddEvent}>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Event Title *</label>
                        <input type="text" required value={formData.title || ''} onChange={(e) => setFormData({...formData, title: e.target.value})} className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Event Date</label>
                        <input type="date" value={formData.eventDate || ''} onChange={(e) => setFormData({...formData, eventDate: e.target.value})} className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea value={formData.description || ''} onChange={(e) => setFormData({...formData, description: e.target.value})} className="input-field h-24" />
                      </div>
                    </div>
                    <div className="mt-6 flex gap-3">
                      <button type="submit" className="btn-primary flex-1">Save Event</button>
                      <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                    </div>
                  </form>
                )}

                {/* Gallery Form */}
                {editingItem.type === 'gallery' && (
                  <form onSubmit={handleAddGallery}>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Image Title</label>
                        <input type="text" value={formData.title || ''} onChange={(e) => setFormData({...formData, title: e.target.value})} className="input-field" placeholder="Optional title for all selected images" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Upload Images (Select Multiple) *</label>
                        <input type="file" multiple accept="image/*" onChange={handleMultiFileUpload} className="input-field" />
                        {uploading && <p className="text-sm text-blue-600 mt-1">Uploading {formData.images?.length > 0 ? 'more' : ''} images...</p>}
                        {formData.images?.length > 0 && <p className="text-sm text-green-600 mt-1">{formData.images.length} image(s) ready</p>}
                      </div>
                    </div>
                    <div className="mt-6 flex gap-3">
                      <button type="submit" disabled={(!formData.images || formData.images.length === 0) || uploading} className="btn-primary flex-1 disabled:opacity-50">Save Images</button>
                      <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                    </div>
                  </form>
                )}

                {/* Student Form */}
                {editingItem.type === 'student' && (
                  <form onSubmit={handleAddStudent}>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Register Number *</label>
                        <input type="text" required value={formData.registerNumber || ''} onChange={(e) => setFormData({...formData, registerNumber: e.target.value})} className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Student Name *</label>
                        <input type="text" required value={formData.name || ''} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                        <input type="text" required value={formData.department || ''} onChange={(e) => setFormData({...formData, department: e.target.value})} className="input-field" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Year of Study *</label>
                          <select required value={formData.yearOfStudy || ''} onChange={(e) => setFormData({...formData, yearOfStudy: e.target.value})} className="input-field">
                            <option value="">Select...</option>
                            <option value="I Year">I Year</option>
                            <option value="II Year">II Year</option>
                            <option value="III Year">III Year</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Joining Year *</label>
                          <input type="text" required placeholder="e.g. 2023-2024" value={formData.academicYearOfJoining || ''} onChange={(e) => setFormData({...formData, academicYearOfJoining: e.target.value})} className="input-field" />
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 flex gap-3">
                      <button type="submit" className="btn-primary flex-1">Add Student</button>
                      <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
