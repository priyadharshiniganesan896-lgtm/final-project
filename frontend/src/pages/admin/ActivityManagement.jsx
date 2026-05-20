import { useState, useEffect, useRef } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Image, X, Save, Calendar, FileText, Eye, EyeOff } from 'lucide-react';

const ACTIVITIES = ['NSS', 'NCC', 'JRC', 'YRC', 'NGC'];

const activityNames = {
  'NSS': 'National Service Scheme',
  'NCC': 'National Cadet Corps',
  'JRC': 'Junior Red Cross',
  'YRC': 'Youth Red Cross',
  'NGC': 'National Green Corps'
};

export default function ActivityManagement() {
  const [selectedActivity, setSelectedActivity] = useState('NSS');
  const [activityData, setActivityData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('about');
  const [showModal, setShowModal] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [galleryEditingId, setGalleryEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const galleryFileInputRef = useRef(null);

  const [aboutForm, setAboutForm] = useState({
    title: '',
    description: '',
    purpose: '',
    objectives: '',
    unitDescription: ''
  });

  const [activityForm, setActivityForm] = useState({
    title: '',
    content: '',
    eventDate: '',
    file_url: ''
  });

  const [galleryForm, setGalleryForm] = useState({
    title: '',
    image_url: ''
  });

  useEffect(() => {
    fetchActivityData();
    fetchActivities();
    fetchGallery();
  }, [selectedActivity]);

  const fetchActivityData = async () => {
    try {
      const res = await api.get(`/website/activity/${selectedActivity}`);
      setActivityData(res.data);
      if (res.data.about) {
        setAboutForm({
          title: res.data.about.title || '',
          description: res.data.about.description || '',
          purpose: res.data.about.purpose || '',
          objectives: res.data.about.objectives || '',
          unitDescription: res.data.about.unitDescription || ''
        });
      }
    } catch (error) {
      console.error('Error fetching activity data:', error);
      setAboutForm({
        title: '',
        description: '',
        purpose: '',
        objectives: '',
        unitDescription: ''
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    try {
      const res = await api.get(`/website/college-activities?activity_name=${selectedActivity}`);
      const filtered = res.data.filter(a => !a.about?.title);
      setActivities(filtered);
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await api.get(`/website/activity-gallery?activity_name=${selectedActivity}`);
      setGallery(res.data);
    } catch (error) {
      console.error('Error fetching gallery:', error);
    }
  };

  const handleAboutSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/website/activity/${selectedActivity}/about`, { about: aboutForm });
      toast.success('About section updated');
      fetchActivityData();
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  const handleActivitySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/website/college-activities/${editingId}`, {
          ...activityForm,
          activity_name: selectedActivity
        });
        toast.success('Activity updated');
      } else {
        await api.post('/website/college-activities', {
          ...activityForm,
          activity_name: selectedActivity
        });
        toast.success('Activity added');
      }
      setShowModal(false);
      resetActivityForm();
      fetchActivities();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleActivityEdit = (activity) => {
    setEditingId(activity._id);
    setActivityForm({
      title: activity.title || '',
      content: activity.content || '',
      eventDate: activity.eventDate ? activity.eventDate.split('T')[0] : '',
      file_url: activity.file_url || ''
    });
    setShowModal(true);
  };

  const handleActivityDelete = async (id) => {
    if (!window.confirm('Delete this activity?')) return;
    try {
      await api.delete(`/website/college-activities/${id}`);
      toast.success('Activity deleted');
      fetchActivities();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const resetActivityForm = () => {
    setEditingId(null);
    setActivityForm({
      title: '',
      content: '',
      eventDate: '',
      file_url: ''
    });
  };

  const handleGallerySubmit = async (e) => {
    e.preventDefault();
    try {
      if (galleryEditingId) {
        await api.put(`/website/activity-gallery/${galleryEditingId}`, {
          ...galleryForm,
          activity_name: selectedActivity
        });
        toast.success('Gallery item updated');
      } else {
        await api.post('/website/activity-gallery', {
          ...galleryForm,
          activity_name: selectedActivity
        });
        toast.success('Gallery item added');
      }
      setShowGalleryModal(false);
      resetGalleryForm();
      fetchGallery();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleGalleryEdit = (item) => {
    setGalleryEditingId(item._id);
    setGalleryForm({
      title: item.title || '',
      image_url: item.image_url || ''
    });
    setShowGalleryModal(true);
  };

  const handleGalleryDelete = async (id) => {
    if (!window.confirm('Delete this image?')) return;
    try {
      await api.delete(`/website/activity-gallery/${id}`);
      toast.success('Image deleted');
      fetchGallery();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const resetGalleryForm = () => {
    setGalleryEditingId(null);
    setGalleryForm({
      title: '',
      image_url: ''
    });
  };

  const handleImageUpload = async (e, formType) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('image', file);
      const res = await api.post('/upload', formDataUpload);
      
      if (formType === 'activity') {
        setActivityForm({ ...activityForm, file_url: res.data.path });
      } else {
        setGalleryForm({ ...galleryForm, image_url: res.data.path });
      }
      toast.success('Image uploaded');
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    return `http://localhost:5000${imagePath}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Activity Management</h1>
        </div>

        {/* Activity Selection */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Select Activity</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {ACTIVITIES.map((activity) => (
              <button
                key={activity}
                onClick={() => setSelectedActivity(activity)}
                className={`p-4 rounded-xl text-left transition-all ${
                  selectedActivity === activity
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                }`}
              >
                <div className="font-bold">{activity}</div>
                <div className={`text-sm ${selectedActivity === activity ? 'text-indigo-100' : 'text-gray-500'}`}>
                  {activityNames[activity]}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('about')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'about'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            About Section
          </button>
          <button
            onClick={() => setActiveTab('activities')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'activities'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Activities
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'gallery'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Gallery
          </button>
        </div>

        {/* About Tab */}
        {activeTab === 'about' && (
          <div className="card">
            <h2 className="text-xl font-bold mb-6">
              About {activityNames[selectedActivity]}
            </h2>
            <form onSubmit={handleAboutSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={aboutForm.title}
                  onChange={(e) => setAboutForm({...aboutForm, title: e.target.value})}
                  className="input-field"
                  placeholder={`About ${activityNames[selectedActivity]}`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={aboutForm.description}
                  onChange={(e) => setAboutForm({...aboutForm, description: e.target.value})}
                  className="input-field"
                  rows={4}
                  placeholder="Enter description about the activity"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Purpose</label>
                <textarea
                  value={aboutForm.purpose}
                  onChange={(e) => setAboutForm({...aboutForm, purpose: e.target.value})}
                  className="input-field"
                  rows={3}
                  placeholder="Enter the purpose of this activity"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Objectives</label>
                <textarea
                  value={aboutForm.objectives}
                  onChange={(e) => setAboutForm({...aboutForm, objectives: e.target.value})}
                  className="input-field"
                  rows={3}
                  placeholder="Enter the objectives of this activity"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Unit Description</label>
                <textarea
                  value={aboutForm.unitDescription}
                  onChange={(e) => setAboutForm({...aboutForm, unitDescription: e.target.value})}
                  className="input-field"
                  rows={3}
                  placeholder="Enter description about the unit"
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Activities Tab */}
        {activeTab === 'activities' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                Activities - {activityNames[selectedActivity]}
              </h2>
              <button 
                onClick={() => { resetActivityForm(); setShowModal(true); }} 
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" /> Add New Activity
              </button>
            </div>

            {activities.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No activities added yet</p>
            ) : (
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity._id} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{activity.title}</h3>
                        {activity.eventDate && (
                          <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(activity.eventDate)}</span>
                          </div>
                        )}
                        {activity.content && (
                          <p className="text-gray-600 mt-2 line-clamp-2">{activity.content}</p>
                        )}
                        {activity.file_url && (
                          <a 
                            href={getImageUrl(activity.file_url)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-indigo-600 text-sm mt-2 inline-flex items-center gap-1"
                          >
                            <FileText className="w-4 h-4" /> View Attachment
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button 
                          onClick={() => handleActivityEdit(activity)} 
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleActivityDelete(activity._id)} 
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Gallery Tab */}
        {activeTab === 'gallery' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                Gallery - {activityNames[selectedActivity]}
              </h2>
              <button 
                onClick={() => { resetGalleryForm(); setShowGalleryModal(true); }} 
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" /> Add New Image
              </button>
            </div>

            {gallery.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No gallery images added yet</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {gallery.map((item) => (
                  <div key={item._id} className="relative group rounded-lg overflow-hidden">
                    <img 
                      src={getImageUrl(item.image_url)} 
                      alt={item.title} 
                      className="w-full h-32 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button 
                        onClick={() => handleGalleryEdit(item)} 
                        className="p-2 bg-white rounded-full text-blue-600 hover:text-blue-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleGalleryDelete(item._id)} 
                        className="p-2 bg-white rounded-full text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {item.title && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-sm p-2 truncate">
                        {item.title}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Activity Form Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingId ? 'Edit Activity Details' : 'Add New Activity'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleActivitySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Activity Title *</label>
                <input
                  type="text"
                  value={activityForm.title}
                  onChange={(e) => setActivityForm({...activityForm, title: e.target.value})}
                  className="input-field"
                  placeholder="Enter activity title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Event Date</label>
                <input
                  type="date"
                  value={activityForm.eventDate}
                  onChange={(e) => setActivityForm({...activityForm, eventDate: e.target.value})}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={activityForm.content}
                  onChange={(e) => setActivityForm({...activityForm, content: e.target.value})}
                  className="input-field"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Media (Image or Document)</label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    {activityForm.file_url && (
                      <div className="mb-2">
                        {activityForm.file_url.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                          <div className="relative inline-block">
                            <img 
                              src={getImageUrl(activityForm.file_url)} 
                              alt="Preview" 
                              className="w-full h-32 object-cover rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => setActivityForm({...activityForm, file_url: ''})}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-gray-100 p-4 rounded-lg flex items-center gap-2">
                            <FileText className="w-6 h-6 text-gray-400" />
                            <span className="text-sm text-gray-600">Document attached</span>
                            <button
                              type="button"
                              onClick={() => setActivityForm({...activityForm, file_url: ''})}
                              className="ml-auto text-red-500 hover:text-red-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    <input
                      type="text"
                      value={activityForm.file_url}
                      onChange={(e) => setActivityForm({...activityForm, file_url: e.target.value})}
                      className="input-field"
                      placeholder="Or enter media URL"
                    />
                  </div>
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => handleImageUpload(e, 'activity')}
                      accept="image/*,.pdf"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-secondary flex items-center gap-2"
                      disabled={uploading}
                    >
                      {uploading ? (
                        <div className="w-4 h-4 border-2 border-gray-500 border-t-gray-300 rounded-full animate-spin" />
                      ) : (
                        <Image className="w-4 h-4" />
                      )}
                      Upload Media
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Update Activity' : 'Add Activity'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gallery Form Modal */}
      {showGalleryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{galleryEditingId ? 'Edit Gallery Image' : 'Add New Gallery Image'}</h2>
              <button onClick={() => setShowGalleryModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleGallerySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({...galleryForm, title: e.target.value})}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Gallery Image *</label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    {galleryForm.image_url && (
                      <div className="mb-2 relative inline-block">
                        <img 
                          src={getImageUrl(galleryForm.image_url)} 
                          alt="Preview" 
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => setGalleryForm({...galleryForm, image_url: ''})}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <input
                      type="text"
                      value={galleryForm.image_url}
                      onChange={(e) => setGalleryForm({...galleryForm, image_url: e.target.value})}
                      className="input-field"
                      placeholder="Or enter image URL"
                    />
                  </div>
                  <div>
                    <input
                      type="file"
                      ref={galleryFileInputRef}
                      onChange={(e) => handleImageUpload(e, 'gallery')}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => galleryFileInputRef.current?.click()}
                      className="btn-secondary flex items-center gap-2"
                      disabled={uploading}
                    >
                      {uploading ? (
                        <div className="w-4 h-4 border-2 border-gray-500 border-t-gray-300 rounded-full animate-spin" />
                      ) : (
                        <Image className="w-4 h-4" />
                      )}
                      Upload Image
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={() => setShowGalleryModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{galleryEditingId ? 'Update' : 'Add'} Image</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
