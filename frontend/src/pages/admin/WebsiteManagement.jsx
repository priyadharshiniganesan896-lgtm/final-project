import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { X, Image, FileText, Video, File, Upload } from 'lucide-react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function WebsiteManagement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('principal');
  const [principal, setPrincipal] = useState({ name: '', qualification: '', message: '', photo: '', email: '', phone: '' });
  const [committees, setCommittees] = useState([]);
  const [events, setEvents] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [instructions, setInstructions] = useState([]);
  const [feeStructures, setFeeStructures] = useState([]);
  const [academicDepartments, setAcademicDepartments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [collegeActivities, setCollegeActivities] = useState([]);
  const [iqacData, setIqacData] = useState([]);
  const [nirfData, setNirfData] = useState(null);
  const [eLinks, setELinks] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [headerFooter, setHeaderFooter] = useState({ header: { collegeLogo: null, govtLogo: null }, footer: {} });
  const [pages, setPages] = useState({ home: {}, about: {} });
  const [sliderImages, setSliderImages] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [officeData, setOfficeData] = useState({ officeHours: {}, contact: {} });
  const [infraData, setInfraData] = useState({ hostel: {}, cafeteria: {}, transport: {} });
  const [officeMembers, setOfficeMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [uploading, setUploading] = useState(false);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState('image');
  const fileInputRef = useRef(null);
  const mediaFileInputRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [
        principalRes, committeesRes, eventsRes, galleryRes, announcementsRes, instructionsRes,
        homeRes, aboutRes, feeRes, activitiesRes, collegeActivitiesRes, iqacRes, nirfRes, deptRes, hfRes, eLinksRes, alumniRes, officeRes, officeMembersRes
      ] = await Promise.all([
        api.get('/website/principal'),
        api.get('/website/committees'),
        api.get('/website/events'),
        api.get('/website/gallery'),
        api.get('/website/announcements'),
        api.get('/website/instructions'),
        api.get('/website/page/home'),
        api.get('/website/page/about'),
        api.get('/website/fee-structure'),
        api.get('/website/activities'),
        api.get('/activity-groups'),
        api.get('/website/iqac'),
        api.get('/website/nirf'),
        api.get('/departments'),
        api.get('/website/header-footer'),
        api.get('/elinks/all'),
        api.get('/alumni/all'),
        api.get('/website/office'),
        api.get('/website/office-members')
      ]);

      if (principalRes.data) setPrincipal(principalRes.data);
      setCommittees(committeesRes.data);
      setEvents(eventsRes.data);
      setGallery(galleryRes.data);
      setAnnouncements(announcementsRes.data);
      setInstructions(instructionsRes.data);
      setPages({ home: homeRes.data.sections || {}, about: aboutRes.data.sections || {} });
      const savedSlider = homeRes.data.sections?.hero?.slider || [];
      setSliderImages(savedSlider);
      setFeeStructures(feeRes.data);
      setActivities(activitiesRes.data);
      setCollegeActivities(collegeActivitiesRes.data || []);
      setIqacData(iqacRes.data);
      setNirfData(nirfRes.data);
      setDepartments(deptRes.data);
      setHeaderFooter(hfRes.data);
      setELinks(eLinksRes.data || []);
      setAlumni(alumniRes.data || []);
      setOfficeData(officeRes.data.sections || { officeHours: {}, contact: {} });
      setOfficeMembers(officeMembersRes.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePrincipal = async () => {
    try {
      await api.post('/website/principal', principal);
      toast.success('Principal details saved');
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleSavePage = async (page) => {
    try {
      await api.put(`/website/page/${page}`, { ...pages[page] });
      toast.success(`${page} page content saved`);
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleSaveSliderImages = async () => {
    try {
      const updatedHome = {
        ...pages.home,
        hero: { ...(pages.home?.hero || {}), slider: sliderImages }
      };
      setPages({ ...pages, home: updatedHome });
      await api.put('/website/page/home', updatedHome);
      toast.success('Slider images saved');
      // Refresh data
      const homeRes = await api.get('/website/page/home');
      setSliderImages(homeRes.data.sections?.hero?.slider || []);
    } catch (error) {
      toast.error('Failed to save slider images');
    }
  };

  const handleAddSliderImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await api.post('/upload', formData);
      setSliderImages([...sliderImages, `/uploads/${res.data.filename}`]);
    } catch (error) {
      toast.error('Upload failed');
    }
  };

  const handleRemoveSliderImage = (idx) => {
    setSliderImages(sliderImages.filter((_, i) => i !== idx));
  };

  const handleFileUpload = async (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);

    try {
      const res = await api.post('/upload', formDataUpload);
      const imageUrl = `/uploads/${res.data.filename}`;
      setFormData({ ...formData, [fieldName]: imageUrl });
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleMediaUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);

    try {
      const res = await api.post('/upload', formDataUpload);
      const mediaUrl = `/uploads/${res.data.filename}`;
      setFormData({ ...formData, mediaUrl });

      if (file.type.startsWith('image/')) {
        setMediaType('image');
        setMediaPreview(`http://localhost:5000${mediaUrl}`);
      } else if (file.type.startsWith('video/')) {
        setMediaType('video');
        setMediaPreview(mediaUrl);
      } else if (file.type === 'application/pdf') {
        setMediaType('pdf');
        setMediaPreview(mediaUrl);
      } else {
        setMediaType('document');
        setMediaPreview(mediaUrl);
      }
      toast.success('Media uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload media');
    } finally {
      setUploading(false);
    }
  };

  const getMediaIcon = (type) => {
    switch (type) {
      case 'image': return <Image className="w-4 h-4" />;
      case 'video': return <Video className="w-4 h-4" />;
      case 'pdf': return <FileText className="w-4 h-4" />;
      default: return <File className="w-4 h-4" />;
    }
  };

  const handleFileUploadSingle = async (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);

    try {
      const res = await api.post('/upload', formDataUpload);
      const imageUrl = `/uploads/${res.data.filename}`;
      setFormData({ ...formData, [fieldName]: imageUrl });
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleAddCommittee = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/website/committees/${editingItem._id}`, formData);
        toast.success('Committee updated');
      } else {
        await api.post('/website/committees', formData);
        toast.success('Committee added');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleDeleteCommittee = async (id) => {
    if (!confirm('Delete this committee?')) return;
    try {
      await api.delete(`/website/committees/${id}`);
      toast.success('Committee deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/website/events/${editingItem._id}`, formData);
        toast.success('Event updated');
      } else {
        await api.post('/website/events', formData);
        toast.success('Event added');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!confirm('Delete this event?')) return;
    try {
      await api.delete(`/website/events/${id}`);
      toast.success('Event deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleAddGallery = async (e) => {
    e.preventDefault();
    try {
      if (formData.images && formData.images.length > 0) {
        for (const image of formData.images) {
          await api.post('/website/gallery', {
            title: formData.title,
            image: image,
            category: formData.category || formData.title,
            date: formData.date
          });
        }
        toast.success(`${formData.images.length} images added`);
      } else if (formData.image) {
        await api.post('/website/gallery', formData);
        toast.success('Image added');
      }
      setShowModal(false);
      setFormData({});
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const compressImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxWidth = 800;
          const scale = maxWidth / img.width;
          canvas.width = maxWidth;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleMultipleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadedImages = [];
      for (const file of files) {
        const compressed = await compressImage(file);
        uploadedImages.push(compressed);
      }
      setFormData({ ...formData, images: uploadedImages });
      toast.success(`${files.length} images ready`);
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteGallery = async (id) => {
    if (!confirm('Delete this image?')) return;
    try {
      await api.delete(`/website/gallery/${id}`);
      toast.success('Image deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleAddAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        mediaType: formData.mediaUrl ? mediaType : undefined
      };
      await api.post('/website/announcements', submitData);
      toast.success('Announcement added');
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/website/announcements/${id}`);
      toast.success('Announcement deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleUpdateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        mediaType: formData.mediaUrl ? mediaType : undefined
      };
      await api.put(`/website/announcements/${editingItem._id}`, submitData);
      toast.success('Announcement updated');
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  const handleAddInstruction = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/website/instructions/${editingItem._id}`, formData);
        toast.success('Instruction updated');
      } else {
        await api.post('/website/instructions', formData);
        toast.success('Instruction added');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleDeleteInstruction = async (id) => {
    if (!confirm('Delete this instruction?')) return;
    try {
      await api.delete(`/website/instructions/${id}`);
      toast.success('Instruction deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleAddFeeStructure = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/website/fee-structure/${editingItem._id}`, formData);
        toast.success('Fee structure updated');
      } else {
        await api.post('/website/fee-structure', formData);
        toast.success('Fee structure added');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleDeleteFeeStructure = async (id) => {
    if (!confirm('Delete this fee structure?')) return;
    try {
      await api.delete(`/website/fee-structure/${id}`);
      toast.success('Fee structure deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/website/activities/${editingItem._id}`, formData);
        toast.success('Activity updated');
      } else {
        await api.post('/website/activities', formData);
        toast.success('Activity added');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleDeleteActivity = async (id) => {
    if (!confirm('Delete this activity?')) return;
    try {
      await api.delete(`/website/activities/${id}`);
      toast.success('Activity deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleAddCollegeActivity = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (editingItem) {
        res = await api.put(`/activity-groups/${editingItem._id}`, formData);
        toast.success('Activity Group updated');
      } else {
        res = await api.post('/activity-groups', formData);
        toast.success('Activity Group added');
      }

      if (res.data.emailStatus === true) {
        toast.success('✅ Mail sent successfully');
      } else if (res.data.emailStatus === false) {
        toast.error('❌ Mail sending failed');
      } else if (res.data.emailStatus === 'exists') {
        toast.error('❌ Mail sending failed. Admin user already exists');
      }

      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleDeleteCollegeActivity = async (id) => {
    if (!confirm('Delete this Activity Group?')) return;
    try {
      await api.delete(`/activity-groups/${id}`);
      toast.success('Activity Group deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleSaveIQAC = async () => {
    try {
      await api.post('/website/iqac', formData);
      toast.success('IQAC data saved');
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleSaveNIRF = async () => {
    try {
      await api.post('/website/nirf', nirfData);
      toast.success('NIRF data saved');
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleSaveHeaderFooter = async () => {
    try {
      await api.post('/website/header-footer', headerFooter);
      toast.success('Header & Footer saved');
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleSaveOffice = async () => {
    try {
      await api.post('/website/office', officeData);
      toast.success('Office information saved');
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleAddOfficeMember = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/website/office-members/${editingItem._id}`, formData);
        toast.success('Office member updated');
      } else {
        await api.post('/website/office-members', formData);
        toast.success('Office member added');
      }
      setShowModal(false);
      setFormData({});
      fetchData();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleDeleteOfficeMember = async (id) => {
    if (!confirm('Delete this office member?')) return;
    try {
      await api.delete(`/website/office-members/${id}`);
      toast.success('Office member deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleOfficeMemberPhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append('image', file);

    try {
      const res = await api.post('/upload', uploadFormData);
      setFormData({ ...formData, photo: `/uploads/${res.data.filename}` });
      toast.success('Photo uploaded successfully');
    } catch (error) {
      console.error('Photo upload error:', error);
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handlePrincipalPhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append('image', file);

    try {
      const res = await api.post('/upload', uploadFormData);
      setPrincipal({ ...principal, photo: `/uploads/${res.data.filename}` });
      toast.success('Photo uploaded successfully');
    } catch (error) {
      console.error('Photo upload error:', error);
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };


  const handleDeleteHomePage = async () => {
    if (!confirm('Are you sure you want to delete the home page content? This will reset all sections.')) return;
    try {
      await api.delete('/website/page/home');
      toast.success('Home page content deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete home page');
    }
  };

  const handleAddELink = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/elinks/${editingItem._id}`, formData);
        toast.success('E-Link updated');
      } else {
        await api.post('/elinks', formData);
        toast.success('E-Link added');
      }
      setShowModal(false);
      setEditingItem(null);
      fetchData();
    } catch (error) {
      toast.error('Failed to save E-Link');
    }
  };

  const handleDeleteELink = async (id) => {
    if (!confirm('Delete this E-Link?')) return;
    try {
      await api.delete(`/elinks/${id}`);
      toast.success('E-Link deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleVerifyAlumni = async (id) => {
    try {
      await api.put(`/alumni/${id}/verify`);
      toast.success('Alumni verified');
      fetchData();
    } catch (error) {
      toast.error('Failed to verify');
    }
  };

  const handleDeleteAlumni = async (id) => {
    if (!confirm('Delete this alumni record?')) return;
    try {
      await api.delete(`/alumni/${id}`);
      toast.success('Alumni deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openModal = (type, item = null) => {
    setEditingItem(item);
    if (type === 'elink') {
      setFormData(item || { title: '', linkUrl: '', description: '' });
    } else if (type === 'committee') {
      setFormData(item || { name: '', description: '', members: [] });
    } else if (type === 'event') {
      setFormData(item || { title: '', description: '', date: '', images: [] });
    } else if (type === 'gallery') {
      setFormData(item || { title: '', description: '', image: '', category: 'general' });
    } else if (type === 'announcement') {
      setFormData(item || { title: '', description: '', date: '', mediaUrl: '', mediaType: 'image', linkUrl: '' });
      setMediaPreview(item?.mediaUrl ? `http://localhost:5000${item.mediaUrl}` : null);
      setMediaType(item?.mediaType || 'image');
    } else if (type === 'instruction') {
      setFormData(item || { title: '', description: '', content: '', category: 'general' });
    } else if (type === 'fee-structure') {
      setFormData(item || { academicYear: '', department: '', course: '', ugPg: 'UG', categories: [], total: 0 });
    } else if (type === 'activity') {
      setFormData(item || { title: '', description: '', type: 'event', date: '', images: [] });
    } else if (type === 'college-activities') {
      setFormData(item ? { ...item } : { name: '', description: '', members: [] });
    } else if (type === 'iqac') {
      setFormData(item || { type: 'iqac_members', description: '', members: [], documents: [] });
    } else if (type === 'office-member') {
      setFormData(item || { name: '', designation: '', phone_number: '', email: '', photo: '' });
    } else {
      setFormData(item || {});
    }
    setShowModal(true);
  };

  const tabs = [
    { id: 'principal', label: 'Principal Details' },
    { id: 'header-footer', label: 'Header & Footer' },
    { id: 'home', label: 'Home Page' },
    { id: 'about', label: 'About Page' },
    { id: 'office', label: 'Office Info' },
    { id: 'office-members', label: 'Office Members' },
    // { id: 'infrastructure', label: 'Infrastructure' },
    { id: 'elinks', label: 'E-Link' },
    { id: 'alumni', label: 'Alumni' },
    { id: 'committees', label: 'Committees' },
    { id: 'college-activities', label: 'Activities' },
    // { id: 'events', label: 'Events' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'announcements', label: 'Announcements' },
    { id: 'instructions', label: 'Instructions' },
    { id: 'fee-structure', label: 'Fee Structure' },
    { id: 'iqac', label: 'IQAC' },
    { id: 'nirf', label: 'NIRF' }
  ];

  if (loading) return <Layout><div className="text-center py-10">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Website Management</h1>

        <div className="flex gap-2 flex-wrap">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'principal' && (
          <div className="card space-y-4">
            <h2 className="text-xl font-bold">Principal Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={principal.name || ''}
                  onChange={(e) => setPrincipal({ ...principal, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
                <input
                  type="text"
                  value={principal.qualification || ''}
                  onChange={(e) => setPrincipal({ ...principal, qualification: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={principal.email || ''}
                  onChange={(e) => setPrincipal({ ...principal, email: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={principal.phone || ''}
                  onChange={(e) => setPrincipal({ ...principal, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Photo</label>
                <div className="flex items-center gap-4">
                  {principal.photo && (
                    <img src={principal.photo} alt="Principal" className="w-20 h-20 object-cover rounded-full" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePrincipalPhotoUpload}
                    className="input-field"
                    disabled={uploading}
                  />
                </div>
                {uploading && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  value={principal.message || ''}
                  onChange={(e) => setPrincipal({ ...principal, message: e.target.value })}
                  className="input-field h-32"
                />
              </div>
            </div>
            <button onClick={handleSavePrincipal} className="btn-primary">Save Principal Details</button>
          </div>
        )}

        {activeTab === 'header-footer' && (
          <div className="card space-y-6">
            <h2 className="text-xl font-bold">Header & Footer Settings</h2>

            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold mb-4 text-indigo-600">Header Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">College Name</label>
                  <input
                    type="text"
                    value={headerFooter.header?.collegeName || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, collegeName: e.target.value } })}
                    className="input-field"
                    placeholder="Government Arts & Science College"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={headerFooter.header?.tagline || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, tagline: e.target.value } })}
                    className="input-field"
                    placeholder="Veerapandi,Theni(Dt)-625534"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={headerFooter.header?.phone || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, phone: e.target.value } })}
                    className="input-field"
                    placeholder=" 9488052017"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={headerFooter.header?.email || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, email: e.target.value } })}
                    className="input-field"
                    placeholder="gascvrp@gmail.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Affiliated To</label>
                  <input
                    type="text"
                    value={headerFooter.header?.affiliatedTo || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, affiliatedTo: e.target.value } })}
                    className="input-field"
                    placeholder="Affiliated to Madurai Kamaraj University"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">College Logo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const formData = new FormData();
                        formData.append('image', file);
                        try {
                          const res = await api.post('/upload', formData);
                          setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, collegeLogo: res.data.path } });
                        } catch (error) {
                          toast.error('Failed to upload logo');
                        }
                      }
                    }}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Or enter logo path (e.g., /uploads/logo.png)"
                    value={headerFooter.header?.collegeLogo || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, collegeLogo: e.target.value } })}
                    className="input-field mt-2"
                  />
                  {(headerFooter.header?.collegeLogo) && (
                    <img src={headerFooter.header.collegeLogo.startsWith('/') || headerFooter.header.collegeLogo.startsWith('http') ? headerFooter.header.collegeLogo : `/${headerFooter.header.collegeLogo}`} alt="College Logo" className="mt-2 w-20 h-20 object-contain border rounded" />
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Government Logo (Tamil Nadu)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const formData = new FormData();
                        formData.append('image', file);
                        try {
                          const res = await api.post('/upload', formData);
                          setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, govtLogo: res.data.path } });
                        } catch (error) {
                          toast.error('Failed to upload logo');
                        }
                      }
                    }}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Or enter logo path (e.g., /uploads/tn-logo.png)"
                    value={headerFooter.header?.govtLogo || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, header: { ...headerFooter.header, govtLogo: e.target.value } })}
                    className="input-field mt-2"
                  />
                  {(headerFooter.header?.govtLogo) && (
                    <img src={headerFooter.header.govtLogo.startsWith('/') || headerFooter.header.govtLogo.startsWith('http') ? headerFooter.header.govtLogo : `/${headerFooter.header.govtLogo}`} alt="Government Logo" className="mt-2 w-20 h-20 object-contain border rounded" />
                  )}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4 text-indigo-600">Footer Settings</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">About Text</label>
                  <textarea
                    value={headerFooter.footer?.about || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, footer: { ...headerFooter.footer, about: e.target.value } })}
                    className="input-field h-24"
                    placeholder="About your college..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={headerFooter.footer?.address || ''}
                    onChange={(e) => setHeaderFooter({ ...headerFooter, footer: { ...headerFooter.footer, address: e.target.value } })}
                    className="input-field"
                    placeholder="Thappugundu Road, Thadichery PO, Veerapandi – 625534"
                  />
                </div>
              </div>
            </div>

            <button onClick={handleSaveHeaderFooter} className="btn-primary">Save Header & Footer</button>
          </div>
        )}

        {activeTab === 'home' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Home Page Content</h2>
              <button onClick={handleDeleteHomePage} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete Home Page</button>
            </div>

            {/* Slider Images Section */}
            <div className="border p-4 rounded-lg bg-gray-50">
              <h3 className="text-lg font-semibold mb-4">Home Page Slider Images</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                {sliderImages.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <img src={img} alt={`Slider ${idx + 1}`} className="w-full h-32 object-cover rounded-lg" />
                    <button
                      onClick={() => handleRemoveSliderImage(idx)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
                <label className="border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-indigo-500 transition-colors h-32">
                  <div className="text-center">
                    <svg className="w-8 h-8 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="text-sm text-gray-500 mt-1">Add Image</span>
                  </div>
                  <input type="file" accept="image/*" onChange={handleAddSliderImage} className="hidden" />
                </label>
              </div>
              <button onClick={handleSaveSliderImages} className="btn-primary">Save Slider Images</button>
            </div>

            <div className="grid grid-cols-1 gap-4">
            </div>
            <button onClick={() => handleSavePage('home')} className="btn-primary">Save Home Page</button>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="card space-y-4">
            <h2 className="text-xl font-bold">About Page Content</h2>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">History Title</label>
                <input
                  type="text"
                  value={pages.about?.history?.title || ''}
                  onChange={(e) => setPages({ ...pages, about: { ...pages.about, history: { ...pages.about.history, title: e.target.value } } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">History Content</label>
                <textarea
                  value={pages.about?.history?.content || ''}
                  onChange={(e) => setPages({ ...pages, about: { ...pages.about, history: { ...pages.about.history, content: e.target.value } } })}
                  className="input-field h-32"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vision</label>
                <textarea
                  value={pages.about?.visionMission?.vision || ''}
                  onChange={(e) => setPages({ ...pages, about: { ...pages.about, visionMission: { ...pages.about.visionMission, vision: e.target.value } } })}
                  className="input-field h-32"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mission</label>
                <textarea
                  value={pages.about?.visionMission?.mission || ''}
                  onChange={(e) => setPages({ ...pages, about: { ...pages.about, visionMission: { ...pages.about.visionMission, mission: e.target.value } } })}
                  className="input-field h-32"
                />
              </div>
            </div>
            <button onClick={() => handleSavePage('about')} className="btn-primary">Save About Page</button>
          </div>
        )}

        {activeTab === 'office' && (
          <div className="card space-y-4">
            <h2 className="text-xl font-bold">Office Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monday - Friday Hours</label>
                <input
                  type="text"
                  value={officeData?.officeHours?.mondayFriday || ''}
                  onChange={(e) => setOfficeData({ ...officeData, officeHours: { ...officeData.officeHours, mondayFriday: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Saturday Hours</label>
                <input
                  type="text"
                  value={officeData?.officeHours?.saturday || ''}
                  onChange={(e) => setOfficeData({ ...officeData, officeHours: { ...officeData.officeHours, saturday: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sunday Hours</label>
                <input
                  type="text"
                  value={officeData?.officeHours?.sunday || ''}
                  onChange={(e) => setOfficeData({ ...officeData, officeHours: { ...officeData.officeHours, sunday: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={officeData?.contact?.phone || ''}
                  onChange={(e) => setOfficeData({ ...officeData, contact: { ...officeData.contact, phone: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={officeData?.contact?.email || ''}
                  onChange={(e) => setOfficeData({ ...officeData, contact: { ...officeData.contact, email: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={officeData?.contact?.location || ''}
                  onChange={(e) => setOfficeData({ ...officeData, contact: { ...officeData.contact, location: e.target.value } })}
                  className="input-field"
                />
              </div>
            </div>
            <button onClick={handleSaveOffice} className="btn-primary">Save Office Information</button>
          </div>
        )}

        {activeTab === 'office-members' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Office Members Management</h2>
              <button onClick={() => openModal('office-member')} className="btn-primary">Add Office Member</button>
            </div>
            {officeMembers.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No office members added yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="px-4 py-3 text-left">Photo</th>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Designation</th>
                      <th className="px-4 py-3 text-left">Phone</th>
                      <th className="px-4 py-3 text-left">Email</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {officeMembers.map((member) => (
                      <tr key={member._id} className="border-b">
                        <td className="px-4 py-3">
                          {member.photo ? (
                            <img src={member.photo} alt={member.name} className="w-12 h-12 rounded-full object-cover" />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="text-gray-500">N/A</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium">{member.name}</td>
                        <td className="px-4 py-3">{member.designation}</td>
                        <td className="px-4 py-3">{member.phone_number || '-'}</td>
                        <td className="px-4 py-3">{member.email || '-'}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => openModal('office-member', member)} className="text-blue-600 hover:underline mr-3">Edit</button>
                          <button onClick={() => handleDeleteOfficeMember(member._id)} className="text-red-600 hover:underline">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'elinks' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">E-Link Management</h2>
              <button onClick={() => openModal('elink')} className="btn-primary">Add E-Link</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left">Title</th>
                    <th className="px-4 py-3 text-left">URL</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {eLinks.map((link) => (
                    <tr key={link._id} className="border-b">
                      <td className="px-4 py-3 font-medium">{link.title}</td>
                      <td className="px-4 py-3">
                        <a href={link.linkUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          {link.linkUrl.substring(0, 40)}...
                        </a>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{link.description?.substring(0, 50)}...</td>
                      <td className="px-4 py-3">
                        <button onClick={() => openModal('elink', link)} className="text-blue-600 hover:underline mr-3">Edit</button>
                        <button onClick={() => handleDeleteELink(link._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {eLinks.length === 0 && (
                <p className="text-center py-8 text-gray-500">No E-Links found. Add your first E-Link.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'alumni' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Alumni Management</h2>
              <p className="text-gray-500">{alumni.filter(a => a.isVerified).length} Verified / {alumni.length} Total</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Batch</th>
                    <th className="px-4 py-3 text-left">Department</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {alumni.map((alum) => (
                    <tr key={alum._id} className="border-b">
                      <td className="px-4 py-3 font-medium">{alum.name}</td>
                      <td className="px-4 py-3">{alum.email}</td>
                      <td className="px-4 py-3">{alum.batch || '-'}</td>
                      <td className="px-4 py-3">{alum.department}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${alum.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {alum.isVerified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {!alum.isVerified && (
                          <button onClick={() => handleVerifyAlumni(alum._id)} className="text-green-600 hover:underline mr-3">Verify</button>
                        )}
                        <button onClick={() => handleDeleteAlumni(alum._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {alumni.length === 0 && (
                <p className="text-center py-8 text-gray-500">No alumni registrations yet.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'committees' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Committees</h2>
              <button onClick={() => openModal('committee')} className="btn-primary">Add Committee</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Members</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {committees.map((committee) => (
                    <tr key={committee._id} className="border-b">
                      <td className="px-4 py-3">{committee.name}</td>
                      <td className="px-4 py-3">{committee.description?.substring(0, 50)}...</td>
                      <td className="px-4 py-3">{committee.members?.length || 0}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => openModal('committee', committee)} className="text-blue-600 hover:underline mr-3">Edit</button>
                        <button onClick={() => handleDeleteCommittee(committee._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="card space-y-4">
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
                  {events.map((event) => (
                    <tr key={event._id} className="border-b">
                      <td className="px-4 py-3">{event.title}</td>
                      <td className="px-4 py-3">{new Date(event.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3">{event.description?.substring(0, 50)}...</td>
                      <td className="px-4 py-3">
                        <button onClick={() => openModal('event', event)} className="text-blue-600 hover:underline mr-3">Edit</button>
                        <button onClick={() => handleDeleteEvent(event._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Gallery Events</h2>
              <button onClick={() => openModal('gallery')} className="btn-primary">Add Event</button>
            </div>
            {(() => {
              const grouped = gallery.reduce((acc, item) => {
                const title = item.title || 'General';
                if (!acc[title]) acc[title] = [];
                acc[title].push(item);
                return acc;
              }, {});
              const events = Object.entries(grouped);
              return events.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No gallery events yet. Add your first event!</p>
              ) : (
                <div className="space-y-6">
                  {events.map(([title, items]) => (
                    <div key={title} className="border rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="font-bold text-lg">{title}</h3>
                        <button onClick={() => {
                          if (confirm(`Delete all ${items.length} images from "${title}"?`)) {
                            items.forEach(item => handleDeleteGallery(item._id));
                          }
                        }} className="text-red-600 hover:text-red-800 text-sm">Delete All</button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {items.map((item) => (
                          <div key={item._id} className="relative group">
                            <img src={item.image} alt={item.title} className="w-full h-24 object-cover rounded-lg" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                              <button onClick={() => handleDeleteGallery(item._id)} className="text-white hover:text-red-400 text-sm">Delete</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Announcements</h2>
              <button onClick={() => openModal('announcement')} className="btn-primary">Add Announcement</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left">Title</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Media</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {announcements.map((item) => (
                    <tr key={item._id} className="border-b">
                      <td className="px-4 py-3">{item.title}</td>
                      <td className="px-4 py-3">{new Date(item.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        {item.mediaUrl ? (
                          <a
                            href={`http://localhost:5000${item.mediaUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                          >
                            {getMediaIcon(item.mediaType || 'document')}
                            <span className="text-xs capitalize">{item.mediaType || 'file'}</span>
                          </a>
                        ) : (
                          <span className="text-gray-400 text-sm">No media</span>
                        )}
                      </td>
                      <td className="px-4 py-3">{item.description?.substring(0, 50)}...</td>
                      <td className="px-4 py-3">
                        <button onClick={() => openModal('announcement', item)} className="text-blue-600 hover:underline mr-3">Edit</button>
                        <button onClick={() => handleDeleteAnnouncement(item._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'instructions' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Instructions</h2>
              <button onClick={() => openModal('instruction')} className="btn-primary">Add Instruction</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left">Title</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {instructions.map((item) => (
                    <tr key={item._id} className="border-b">
                      <td className="px-4 py-3">{item.title}</td>
                      <td className="px-4 py-3">{item.category || 'general'}</td>
                      <td className="px-4 py-3">{item.description?.substring(0, 50)}...</td>
                      <td className="px-4 py-3">
                        <button onClick={() => openModal('instruction', item)} className="text-blue-600 hover:underline mr-3">Edit</button>
                        <button onClick={() => handleDeleteInstruction(item._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {instructions.length === 0 && (
                <p className="text-center py-8 text-gray-500">No instructions found. Add your first instruction.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'fee-structure' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Fee Structure</h2>
              <button onClick={() => openModal('fee-structure')} className="btn-primary">Add Fee Structure</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left">Department</th>
                    <th className="px-4 py-3 text-left">Course</th>
                    <th className="px-4 py-3 text-left">UG/PG</th>
                    <th className="px-4 py-3 text-left">Academic Year</th>
                    <th className="px-4 py-3 text-left">Total (₹)</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {feeStructures.map((item) => (
                    <tr key={item._id} className="border-b">
                      <td className="px-4 py-3">{item.department}</td>
                      <td className="px-4 py-3">{item.course}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${item.ugPg === 'UG' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                          {item.ugPg}
                        </span>
                      </td>
                      <td className="px-4 py-3">{item.academicYear}</td>
                      <td className="px-4 py-3">₹{item.total?.toLocaleString() || 0}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => openModal('fee-structure', item)} className="text-blue-600 hover:underline mr-3">Edit</button>
                        <button onClick={() => handleDeleteFeeStructure(item._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'college-activities' && (
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Activities Clubs & Groups</h2>
              <button onClick={() => openModal('college-activities')} className="btn-primary">Add Activity</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left">Activity Name</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Members</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {collegeActivities.map((item) => (
                    <tr key={item._id} className="border-b">
                      <td className="px-4 py-3 font-medium">{item.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-md">
                        {item.description ? (
                          <div className="whitespace-pre-wrap">
                            {item.description.length > 100
                              ? `${item.description.substring(0, 100)}...`
                              : item.description}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">No description</span>
                        )}
                      </td>
                      <td className="px-4 py-3">{item.members?.length || 0} Members</td>
                      <td className="px-4 py-3">
                        <button onClick={() => openModal('college-activities', item)} className="text-blue-600 hover:underline mr-3">Edit</button>
                        <button onClick={() => handleDeleteCollegeActivity(item._id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {collegeActivities.length === 0 && (
                <p className="text-center py-8 text-gray-500">No activities found. Add an Activity Group!</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'iqac' && (
          <div className="card space-y-4">
            <h2 className="text-xl font-bold">IQAC Management</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['iqac_members', 'aishe', 'aishe_members', 'rusa'].map((type) => {
                const data = iqacData.find(d => d.type === type);
                return (
                  <div key={type} className="border rounded-lg p-4">
                    <h3 className="font-bold mb-2 capitalize">{type.replace('_', ' ')}</h3>
                    <p className="text-sm text-gray-500">{data?.members?.length || 0} members</p>
                    <p className="text-sm text-gray-500">{data?.documents?.length || 0} documents</p>
                    <button
                      onClick={() => openModal('iqac', data || { type })}
                      className="mt-2 text-blue-600 hover:underline text-sm"
                    >
                      Edit
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'nirf' && (
          <div className="card space-y-4">
            <h2 className="text-xl font-bold">NIRF Management</h2>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={nirfData?.description || ''}
                  onChange={(e) => setNirfData({ ...nirfData, description: e.target.value })}
                  className="input-field h-32"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Latest Rank</label>
                  <input
                    type="text"
                    value={nirfData?.latestRanking?.rank || ''}
                    onChange={(e) => setNirfData({ ...nirfData, latestRanking: { ...nirfData?.latestRanking, rank: e.target.value } })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <input
                    type="text"
                    value={nirfData?.latestRanking?.year || ''}
                    onChange={(e) => setNirfData({ ...nirfData, latestRanking: { ...nirfData?.latestRanking, year: e.target.value } })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={nirfData?.latestRanking?.category || ''}
                    onChange={(e) => setNirfData({ ...nirfData, latestRanking: { ...nirfData?.latestRanking, category: e.target.value } })}
                    className="input-field"
                  />
                </div>
              </div>
              <button onClick={handleSaveNIRF} className="btn-primary">Save NIRF Data</button>
            </div>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-bold mb-4">
                {activeTab === 'elinks' && (editingItem ? 'Edit E-Link' : 'Add E-Link')}
                {activeTab === 'committees' && (editingItem ? 'Edit Committee' : 'Add Committee')}
                {activeTab === 'events' && (editingItem ? 'Edit Event' : 'Add Event')}
                {activeTab === 'gallery' && 'Add Gallery Image'}
                {activeTab === 'announcements' && (editingItem ? 'Edit Announcement' : 'Add Announcement')}
                {activeTab === 'instructions' && (editingItem ? 'Edit Instruction' : 'Add Instruction')}
                {activeTab === 'office-members' && (editingItem ? 'Edit Office Member' : 'Add Office Member')}
              </h3>

              {/* E-Link Form */}
              {activeTab === 'elinks' && (
                <form onSubmit={handleAddELink}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">E-Link URL</label>
                    <input
                      type="url"
                      value={formData.linkUrl || ''}
                      onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                      className="input-field"
                      placeholder="https://example.com"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field h-24"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">{editingItem ? 'Update' : 'Add'} E-Link</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* Committee Form */}
              {activeTab === 'committees' && (
                <form onSubmit={handleAddCommittee}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Committee Name</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field h-24"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Members</label>
                    {formData.members?.map((member, idx) => (
                      <div key={idx} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          placeholder="Name"
                          value={member.name || ''}
                          onChange={(e) => {
                            const newMembers = [...formData.members];
                            newMembers[idx].name = e.target.value;
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="input-field flex-1"
                        />
                        <input
                          type="text"
                          placeholder="Designation"
                          value={member.designation || ''}
                          onChange={(e) => {
                            const newMembers = [...formData.members];
                            newMembers[idx].designation = e.target.value;
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="input-field flex-1"
                        />
                        <input
                          type="text"
                          placeholder="Role"
                          value={member.role || ''}
                          onChange={(e) => {
                            const newMembers = [...formData.members];
                            newMembers[idx].role = e.target.value;
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="input-field flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newMembers = formData.members.filter((_, i) => i !== idx);
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, members: [...(formData.members || []), { name: '', designation: '', role: '' }] })}
                      className="text-blue-600 text-sm font-medium"
                    >
                      + Add Member
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">Save</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* Event Form */}
              {activeTab === 'events' && (
                <form onSubmit={handleAddEvent}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field h-24"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Date</label>
                    <input
                      type="date"
                      value={formData.date ? new Date(formData.date).toISOString().split('T')[0] : ''}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'image')}
                      className="input-field"
                      ref={fileInputRef}
                    />
                    {formData.images?.[0] && (
                      <div className="mt-2">
                        <img src={formData.images[0]} alt="Preview" className="w-32 h-32 object-cover rounded" />
                        <input
                          type="text"
                          value={formData.images[0]}
                          onChange={(e) => setFormData({ ...formData, images: [e.target.value] })}
                          className="input-field mt-2"
                          placeholder="Or enter image URL"
                        />
                      </div>
                    )}
                    {uploading && <p className="text-sm text-blue-600 mt-1">Uploading...</p>}
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">Save</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* Gallery Form */}
              {activeTab === 'gallery' && (
                <form onSubmit={handleAddGallery}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value, category: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Sports Day 2026"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Date</label>
                    <input
                      type="date"
                      value={formData.date || ''}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload Multiple Images</label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMultipleImageUpload}
                      className="input-field"
                    />
                    {uploading && <p className="text-sm text-blue-600 mt-1">Uploading...</p>}
                    {formData.images && formData.images.length > 0 && (
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        {formData.images.map((img, idx) => (
                          <div key={idx} className="relative">
                            <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-20 object-cover rounded" />
                            <button
                              type="button"
                              onClick={() => setFormData({ ...formData, images: formData.images.filter((_, i) => i !== idx) })}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-gray-500 mt-2">Select multiple images to upload at once</p>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1" disabled={!formData.images || formData.images.length === 0}>
                      Add {formData.images?.length || 0} Images
                    </button>
                    <button type="button" onClick={() => { setShowModal(false); setFormData({}); }} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* Announcement Form */}
              {activeTab === 'announcements' && (
                <form onSubmit={editingItem ? handleUpdateAnnouncement : handleAddAnnouncement}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field h-24"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={formData.date ? new Date(formData.date).toISOString().split('T')[0] : ''}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Media (Image/PDF/Video/Doc)</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="file"
                        ref={mediaFileInputRef}
                        accept="image/*,.pdf,.doc,.docx,video/*"
                        onChange={handleMediaUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => mediaFileInputRef.current?.click()}
                        className="btn-secondary flex items-center gap-2"
                        disabled={uploading}
                      >
                        <Upload className="w-4 h-4" />
                        {uploading ? 'Uploading...' : 'Upload Media'}
                      </button>
                      {formData.mediaUrl && (
                        <button
                          type="button"
                          onClick={() => { setFormData({ ...formData, mediaUrl: '' }); setMediaPreview(null); }}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {mediaPreview && (
                      <div className="mt-3 p-3 border rounded-lg bg-gray-50">
                        {mediaType === 'image' ? (
                          <img src={mediaPreview} alt="Preview" className="max-h-40 mx-auto" />
                        ) : mediaType === 'video' ? (
                          <video src={mediaPreview} controls className="max-h-40 mx-auto" />
                        ) : mediaType === 'pdf' ? (
                          <div className="flex items-center justify-center gap-2 p-4">
                            <FileText className="w-8 h-8 text-red-600" />
                            <span className="text-sm text-gray-600">PDF Document</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-2 p-4">
                            <File className="w-8 h-8 text-blue-600" />
                            <span className="text-sm text-gray-600">Document</span>
                          </div>
                        )}
                        <a href={mediaPreview} target="_blank" rel="noopener noreferrer" className="block text-center text-blue-600 text-sm mt-2 hover:underline">
                          View Full
                        </a>
                      </div>
                    )}
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Link (External URL)</label>
                    <input
                      type="url"
                      value={formData.linkUrl || ''}
                      onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                      className="input-field"
                      placeholder="https://example.com or https://drive.google.com/..."
                    />
                    <p className="text-xs text-gray-500 mt-1">Add a link to Google Drive, external website, PDF, etc.</p>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">{editingItem ? 'Update' : 'Save'}</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* Instruction Form */}
              {activeTab === 'instructions' && (
                <form onSubmit={handleAddInstruction}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <input
                      type="text"
                      value={formData.category || ''}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input-field"
                      placeholder="general, exam, admission, etc."
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field h-20"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Content (Optional)</label>
                    <textarea
                      value={formData.content || ''}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="input-field h-32"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">{editingItem ? 'Update' : 'Save'}</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* Office Member Form */}
              {activeTab === 'office-members' && (
                <form onSubmit={handleAddOfficeMember}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                    <input
                      type="text"
                      value={formData.designation || ''}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Administrative Officer, Clerk, etc."
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={formData.phone_number || ''}
                      onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Photo</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleOfficeMemberPhotoUpload}
                      className="input-field"
                    />
                    {formData.photo && (
                      <div className="mt-2">
                        <img src={formData.photo} alt="Preview" className="w-24 h-24 object-cover rounded" />
                      </div>
                    )}
                    {uploading && <p className="text-sm text-blue-600 mt-1">Uploading...</p>}
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">{editingItem ? 'Update' : 'Add'} Member</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* Fee Structure Form */}
              {activeTab === 'fee-structure' && (
                <form onSubmit={handleAddFeeStructure}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
                    <input
                      type="text"
                      value={formData.academicYear || ''}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                      className="input-field"
                      placeholder="e.g., 2025-2026"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                    <select
                      value={formData.department || ''}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">Select Department</option>
                      {[...new Set(departments.map(d => d.branch))].map(branch => (
                        <option key={branch} value={branch}>{branch}</option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                    <select
                      value={formData.course || ''}
                      onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">Select Course</option>
                      {departments.map(dept => (
                        <option key={dept._id} value={dept.course}>
                          {dept.course}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">UG / PG</label>
                    <select
                      value={formData.ugPg || 'UG'}
                      onChange={(e) => setFormData({ ...formData, ugPg: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="UG">UG</option>
                      <option value="PG">PG</option>
                    </select>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fee Categories (Optional)</label>
                    {formData.categories?.map((cat, idx) => (
                      <div key={idx} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          placeholder="Category"
                          value={cat.category || ''}
                          onChange={(e) => {
                            const newCats = [...formData.categories];
                            newCats[idx].category = e.target.value;
                            setFormData({ ...formData, categories: newCats });
                          }}
                          className="input-field flex-1"
                        />
                        <input
                          type="number"
                          placeholder="Amount"
                          value={cat.amount || ''}
                          onChange={(e) => {
                            const newCats = [...formData.categories];
                            newCats[idx].amount = parseInt(e.target.value) || 0;
                            setFormData({ ...formData, categories: newCats });
                          }}
                          className="input-field w-32"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newCats = formData.categories.filter((_, i) => i !== idx);
                            setFormData({ ...formData, categories: newCats });
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, categories: [...(formData.categories || []), { category: '', amount: 0 }] })}
                      className="text-blue-600 text-sm font-medium"
                    >
                      + Add Category
                    </button>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Fee (₹)</label>
                    <input
                      type="number"
                      value={formData.total || 0}
                      onChange={(e) => setFormData({ ...formData, total: parseInt(e.target.value) || 0 })}
                      className="input-field"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">Save</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* College Activity Form */}
              {activeTab === 'college-activities' && (
                <form onSubmit={handleAddCollegeActivity}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Activity Name *</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field h-24"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Members</label>
                    {formData.members?.map((member, idx) => (
                      <div key={idx} className="flex flex-wrap gap-2 mb-2 p-3 border rounded bg-gray-50">
                        <input
                          type="text"
                          placeholder="Name *"
                          value={member.name || ''}
                          onChange={(e) => {
                            const newMembers = [...formData.members];
                            newMembers[idx].name = e.target.value;
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="input-field flex-1 min-w-[150px]"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Designation"
                          value={member.designation || ''}
                          onChange={(e) => {
                            const newMembers = [...formData.members];
                            newMembers[idx].designation = e.target.value;
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="input-field flex-1 min-w-[120px]"
                        />
                        <select
                          value={member.role || 'Member'}
                          onChange={(e) => {
                            const newMembers = [...formData.members];
                            newMembers[idx].role = e.target.value;
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="input-field w-32"
                        >
                          <option value="Member">Member</option>
                          <option value="Admin">Admin</option>
                          <option value="Coordinator">Coordinator</option>
                        </select>
                        {member.role === 'Admin' && (
                          <input
                            type="email"
                            placeholder="Email (required for Admin) *"
                            value={member.email || ''}
                            onChange={(e) => {
                              const newMembers = [...formData.members];
                              newMembers[idx].email = e.target.value;
                              setFormData({ ...formData, members: newMembers });
                            }}
                            className="input-field w-full mt-2"
                            required
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const newMembers = formData.members.filter((_, i) => i !== idx);
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="text-red-500 hover:text-red-700 ml-auto mt-2 sm:mt-0"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, members: [...(formData.members || []), { name: '', designation: '', role: 'Member', email: '' }] })}
                      className="text-blue-600 text-sm font-medium mt-2 block"
                    >
                      + Add Member
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">Save Activity</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}

              {/* IQAC Form */}
              {activeTab === 'iqac' && (
                <form onSubmit={handleSaveIQAC}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={formData.type || 'iqac_members'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="input-field"
                    >
                      <option value="iqac_members">IQAC Members</option>
                      <option value="aishe">AISHE</option>
                      <option value="aishe_members">AISHE Members</option>
                      <option value="rusa">RUSA</option>
                    </select>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field h-24"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Members</label>
                    {formData.members?.map((member, idx) => (
                      <div key={idx} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          placeholder="Name"
                          value={member.name || ''}
                          onChange={(e) => {
                            const newMembers = [...formData.members];
                            newMembers[idx].name = e.target.value;
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="input-field flex-1"
                        />
                        <input
                          type="text"
                          placeholder="Designation"
                          value={member.designation || ''}
                          onChange={(e) => {
                            const newMembers = [...formData.members];
                            newMembers[idx].designation = e.target.value;
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="input-field flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newMembers = formData.members.filter((_, i) => i !== idx);
                            setFormData({ ...formData, members: newMembers });
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, members: [...(formData.members || []), { name: '', designation: '' }] })}
                      className="text-blue-600 text-sm font-medium"
                    >
                      + Add Member
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1">Save</button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
