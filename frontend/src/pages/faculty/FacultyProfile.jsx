import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  User, GraduationCap, Briefcase, Award, BookOpen, 
  Globe, Edit, Trash2, Plus, Printer, Save, X 
} from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';
const COLLEGE_NAME = 'GASCV';

export default function FacultyProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('personal');
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/faculty-profile/my-profile');
      setProfile(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePersonal = async () => {
    try {
      await api.put('/faculty-profile/personal', profile.personalDetails);
      toast.success('Personal details saved');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  const handleAddItem = async (endpoint, data) => {
    try {
      await api.post(`/faculty-profile/${endpoint}`, data);
      toast.success('Added successfully');
      fetchProfile();
      setShowModal(false);
    } catch (error) {
      toast.error('Failed to add');
    }
  };

  const handleUpdateItem = async (endpoint, id, data) => {
    try {
      await api.put(`/faculty-profile/${endpoint}/${id}`, data);
      toast.success('Updated successfully');
      fetchProfile();
      setEditingId(null);
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  const handleDeleteItem = async (endpoint, id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api.delete(`/faculty-profile/${endpoint}/${id}`);
      toast.success('Deleted');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setFormData(item || {});
    setEditingId(item?._id || null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({});
    setEditingId(null);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  const sections = [
    { id: 'personal', label: 'Personal Details', icon: User },
    { id: 'qualification', label: 'Qualification', icon: GraduationCap },
    { id: 'teaching', label: 'Teaching Experience', icon: Briefcase },
    { id: 'position-college', label: 'Position in College', icon: Award },
    { id: 'position-outside', label: 'Position Outside', icon: Globe },
    { id: 'specialization', label: 'Specialization', icon: BookOpen },
    { id: 'research', label: 'Research Guidance', icon: Award },
    { id: 'programme', label: 'Programmes Attended', icon: GraduationCap },
    { id: 'book', label: 'Books Published', icon: BookOpen },
    { id: 'seminar', label: 'Seminars & Conferences', icon: Globe },
    { id: 'journal', label: 'Journal Articles', icon: BookOpen },
    { id: 'project', label: 'Projects', icon: Briefcase },
    { id: 'board', label: 'Board of Studies', icon: Award },
    { id: 'countries', label: 'Countries Visited', icon: Globe },
  ];

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-64 flex-shrink-0 no-print">
          <div className="card sticky top-4">
            <h2 className="text-lg font-bold mb-4">Profile Sections</h2>
            <div className="space-y-1">
              {sections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <button
                    key={sec.id}
                    onClick={() => setActiveSection(sec.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeSection === sec.id
                        ? 'bg-blue-600 text-white'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{sec.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              onClick={handlePrint}
              className="mt-4 w-full btn-primary flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" /> Print Profile
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-6">
          {activeSection === 'personal' && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Personal Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input
                    type="text"
                    value={profile?.personalDetails?.name || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, name: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Designation</label>
                  <input
                    type="text"
                    value={profile?.personalDetails?.designation || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, designation: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Department</label>
                  <input
                    type="text"
                    value={profile?.personalDetails?.department || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, department: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    type="text"
                    value={profile?.personalDetails?.phone || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, phone: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={profile?.personalDetails?.email || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, email: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={profile?.personalDetails?.dateOfBirth?.split('T')[0] || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, dateOfBirth: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Years of Teaching (Other)</label>
                  <input
                    type="number"
                    value={profile?.personalDetails?.experienceOtherCollege || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, experienceOtherCollege: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Years of Teaching (This College)</label>
                  <input
                    type="number"
                    value={profile?.personalDetails?.experienceThisCollege || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, experienceThisCollege: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Residential Address</label>
                  <textarea
                    value={profile?.personalDetails?.residentialAddress || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      personalDetails: { ...profile.personalDetails, residentialAddress: e.target.value }
                    })}
                    className="input-field"
                    rows={2}
                  />
                </div>
              </div>
              <button onClick={handleSavePersonal} className="btn-primary mt-4">
                Save Personal Details
              </button>
            </div>
          )}

          {activeSection === 'qualification' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Qualification</h2>
                <button onClick={() => openModal('qualification')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Degree</th>
                    <th className="px-4 py-2 text-left">Discipline</th>
                    <th className="px-4 py-2 text-left">Institution</th>
                    <th className="px-4 py-2 text-left">Year</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.qualifications?.map((q, i) => (
                    <tr key={q._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{q.degree}</td>
                      <td className="px-4 py-2">{q.discipline}</td>
                      <td className="px-4 py-2">{q.institution}</td>
                      <td className="px-4 py-2">{q.year}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('qualification', q)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('qualification', q._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.qualifications || profile.qualifications.length === 0) && (
                    <tr><td colSpan={6} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'teaching' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Teaching Experience</h2>
                <button onClick={() => openModal('teaching')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Level</th>
                    <th className="px-4 py-2 text-left">Years</th>
                    <th className="px-4 py-2 text-left">From - To</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.teachingExperiences?.map((t, i) => (
                    <tr key={t._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{t.level}</td>
                      <td className="px-4 py-2">{t.years}</td>
                      <td className="px-4 py-2">{t.from} - {t.to}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('teaching', t)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('teaching-experience', t._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.teachingExperiences || profile.teachingExperiences.length === 0) && (
                    <tr><td colSpan={5} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'position-college' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Position Held in This College</h2>
                <button onClick={() => openModal('position-college')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Position</th>
                    <th className="px-4 py-2 text-left">Duration</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.positionsInCollege?.map((p, i) => (
                    <tr key={p._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{p.positionName}</td>
                      <td className="px-4 py-2">{p.from} - {p.to}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('position-college', p)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('position-college', p._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.positionsInCollege || profile.positionsInCollege.length === 0) && (
                    <tr><td colSpan={4} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'position-outside' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Position Held Outside</h2>
                <button onClick={() => openModal('position-outside')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Institution</th>
                    <th className="px-4 py-2 text-left">Position</th>
                    <th className="px-4 py-2 text-left">Duration</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.positionsOutside?.map((p, i) => (
                    <tr key={p._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{p.institutionName}</td>
                      <td className="px-4 py-2">{p.positionName}</td>
                      <td className="px-4 py-2">{p.from} - {p.to}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('position-outside', p)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('position-outside', p._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.positionsOutside || profile.positionsOutside.length === 0) && (
                    <tr><td colSpan={5} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'specialization' && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Area of Specialization</h2>
              {[1, 2, 3, 4, 5].map((num) => (
                <div key={num} className="mb-3">
                  <label className="block text-sm font-medium mb-1">Specialization {num}</label>
                  <input
                    type="text"
                    value={profile?.specializations?.[num - 1]?.specialization || ''}
                    onChange={(e) => {
                      const newSpecs = [...(profile?.specializations || [])];
                      newSpecs[num - 1] = { specialization: e.target.value };
                      setProfile({ ...profile, specializations: newSpecs });
                    }}
                    className="input-field"
                  />
                </div>
              ))}
              <button
                onClick={async () => {
                  try {
                    await api.put('/faculty-profile/specializations', profile.specializations);
                    toast.success('Saved');
                    fetchProfile();
                  } catch (e) {
                    toast.error('Failed');
                  }
                }}
                className="btn-primary mt-2"
              >
                Save Specializations
              </button>
            </div>
          )}

          {activeSection === 'research' && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Research Guidance</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Ph.D Supervisor (Year)</label>
                  <input
                    type="text"
                    value={profile?.researchGuidance?.phdSupervisorYear || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      researchGuidance: { ...profile.researchGuidance, phdSupervisorYear: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">M.Phil Guided</label>
                  <input
                    type="number"
                    value={profile?.researchGuidance?.mphilGuided || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      researchGuidance: { ...profile.researchGuidance, mphilGuided: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Ph.D Guided</label>
                  <input
                    type="number"
                    value={profile?.researchGuidance?.phdGuided || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      researchGuidance: { ...profile.researchGuidance, phdGuided: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Ph.D Ongoing</label>
                  <input
                    type="number"
                    value={profile?.researchGuidance?.phdOngoing || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      researchGuidance: { ...profile.researchGuidance, phdOngoing: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>
              </div>
              <button
                onClick={async () => {
                  try {
                    await api.put('/faculty-profile/research-guidance', profile.researchGuidance);
                    toast.success('Saved');
                    fetchProfile();
                  } catch (e) {
                    toast.error('Failed');
                  }
                }}
                className="btn-primary mt-4"
              >
                Save Research Guidance
              </button>
            </div>
          )}

          {activeSection === 'programme' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Programmes Attended</h2>
                <button onClick={() => openModal('programme')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Programme</th>
                    <th className="px-4 py-2 text-left">Theme</th>
                    <th className="px-4 py-2 text-left">Organized By</th>
                    <th className="px-4 py-2 text-left">Year</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.programmesAttended?.map((p, i) => (
                    <tr key={p._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{p.programme}</td>
                      <td className="px-4 py-2">{p.theme}</td>
                      <td className="px-4 py-2">{p.organizedBy}</td>
                      <td className="px-4 py-2">{p.year}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('programme', p)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('programme', p._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.programmesAttended || profile.programmesAttended.length === 0) && (
                    <tr><td colSpan={6} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'book' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Books Published</h2>
                <button onClick={() => openModal('book')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Book Name</th>
                    <th className="px-4 py-2 text-left">Chapter</th>
                    <th className="px-4 py-2 text-left">ISBN</th>
                    <th className="px-4 py-2 text-left">Year</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.booksPublished?.map((b, i) => (
                    <tr key={b._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{b.bookName}</td>
                      <td className="px-4 py-2">{b.chapter}</td>
                      <td className="px-4 py-2">{b.isbn}</td>
                      <td className="px-4 py-2">{b.year}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('book', b)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('book', b._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.booksPublished || profile.booksPublished.length === 0) && (
                    <tr><td colSpan={6} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'seminar' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Seminars & Conferences</h2>
                <button onClick={() => openModal('seminar')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Programme</th>
                    <th className="px-4 py-2 text-left">Organized By</th>
                    <th className="px-4 py-2 text-left">Year</th>
                    <th className="px-4 py-2 text-left">Type</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.seminarsConferences?.map((s, i) => (
                    <tr key={s._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{s.programme}</td>
                      <td className="px-4 py-2">{s.organizedBy}</td>
                      <td className="px-4 py-2">{s.year}</td>
                      <td className="px-4 py-2">{s.attendedOrPresented}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('seminar', s)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('seminar', s._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.seminarsConferences || profile.seminarsConferences.length === 0) && (
                    <tr><td colSpan={6} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'journal' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Journal Articles</h2>
                <button onClick={() => openModal('journal')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Journal Name</th>
                    <th className="px-4 py-2 text-left">Month/Year</th>
                    <th className="px-4 py-2 text-left">Volume</th>
                    <th className="px-4 py-2 text-left">Issue</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.journalArticles?.map((j, i) => (
                    <tr key={j._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{j.journalName}</td>
                      <td className="px-4 py-2">{j.monthYear}</td>
                      <td className="px-4 py-2">{j.volumeNo}</td>
                      <td className="px-4 py-2">{j.issueNo}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('journal', j)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('journal', j._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.journalArticles || profile.journalArticles.length === 0) && (
                    <tr><td colSpan={6} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'project' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Projects Undertaken</h2>
                <button onClick={() => openModal('project')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Title</th>
                    <th className="px-4 py-2 text-left">PI</th>
                    <th className="px-4 py-2 text-left">Sponsored By</th>
                    <th className="px-4 py-2 text-left">Year</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.projects?.map((p, i) => (
                    <tr key={p._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{p.title}</td>
                      <td className="px-4 py-2">{p.principalInvestigator}</td>
                      <td className="px-4 py-2">{p.sponsoredBy}</td>
                      <td className="px-4 py-2">{p.year}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('project', p)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('project', p._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.projects || profile.projects.length === 0) && (
                    <tr><td colSpan={6} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'board' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Board of Studies</h2>
                <button onClick={() => openModal('board')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Institution</th>
                    <th className="px-4 py-2 text-left">Period</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.boardOfStudies?.map((b, i) => (
                    <tr key={b._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{b.institutionName}</td>
                      <td className="px-4 py-2">{b.from} - {b.to}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('board', b)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('board-studies', b._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.boardOfStudies || profile.boardOfStudies.length === 0) && (
                    <tr><td colSpan={4} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === 'countries' && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Countries Visited</h2>
                <button onClick={() => openModal('countries')} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">S.No</th>
                    <th className="px-4 py-2 text-left">Institution</th>
                    <th className="px-4 py-2 text-left">Purpose</th>
                    <th className="px-4 py-2 text-left">Year</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profile?.countriesVisited?.map((c, i) => (
                    <tr key={c._id} className="border-b">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{c.institutionName}</td>
                      <td className="px-4 py-2">{c.purpose}</td>
                      <td className="px-4 py-2">{c.year}</td>
                      <td className="px-4 py-2 text-center">
                        <button onClick={() => openModal('countries', c)} className="text-blue-600 mr-2"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteItem('country-visited', c._id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {(!profile?.countriesVisited || profile.countriesVisited.length === 0) && (
                    <tr><td colSpan={5} className="px-4 py-4 text-center text-gray-500">No records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">
                {editingId ? 'Edit' : 'Add'} {modalType.replace('-', ' ').toUpperCase()}
              </h3>
              <button onClick={closeModal}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              {modalType === 'qualification' && (
                <>
                  <input type="text" placeholder="Degree" value={formData.degree || ''} onChange={(e) => setFormData({...formData, degree: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Discipline" value={formData.discipline || ''} onChange={(e) => setFormData({...formData, discipline: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Institution" value={formData.institution || ''} onChange={(e) => setFormData({...formData, institution: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Year" value={formData.year || ''} onChange={(e) => setFormData({...formData, year: e.target.value})} className="input-field" />
                </>
              )}
              {modalType === 'teaching' && (
                <>
                  <select value={formData.level || ''} onChange={(e) => setFormData({...formData, level: e.target.value})} className="input-field">
                    <option value="">Select Level</option>
                    <option value="UG">UG</option>
                    <option value="PG">PG</option>
                  </select>
                  <input type="number" placeholder="Number of Years" value={formData.years || ''} onChange={(e) => setFormData({...formData, years: e.target.value})} className="input-field" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="From" value={formData.from || ''} onChange={(e) => setFormData({...formData, from: e.target.value})} className="input-field" />
                    <input type="text" placeholder="To" value={formData.to || ''} onChange={(e) => setFormData({...formData, to: e.target.value})} className="input-field" />
                  </div>
                </>
              )}
              {modalType === 'position-college' && (
                <>
                  <input type="text" placeholder="Position Name" value={formData.positionName || ''} onChange={(e) => setFormData({...formData, positionName: e.target.value})} className="input-field" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="From" value={formData.from || ''} onChange={(e) => setFormData({...formData, from: e.target.value})} className="input-field" />
                    <input type="text" placeholder="To" value={formData.to || ''} onChange={(e) => setFormData({...formData, to: e.target.value})} className="input-field" />
                  </div>
                </>
              )}
              {modalType === 'position-outside' && (
                <>
                  <input type="text" placeholder="Institution Name" value={formData.institutionName || ''} onChange={(e) => setFormData({...formData, institutionName: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Position Name" value={formData.positionName || ''} onChange={(e) => setFormData({...formData, positionName: e.target.value})} className="input-field" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="From" value={formData.from || ''} onChange={(e) => setFormData({...formData, from: e.target.value})} className="input-field" />
                    <input type="text" placeholder="To" value={formData.to || ''} onChange={(e) => setFormData({...formData, to: e.target.value})} className="input-field" />
                  </div>
                </>
              )}
              {modalType === 'programme' && (
                <>
                  <input type="text" placeholder="Programme" value={formData.programme || ''} onChange={(e) => setFormData({...formData, programme: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Theme" value={formData.theme || ''} onChange={(e) => setFormData({...formData, theme: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Organized By" value={formData.organizedBy || ''} onChange={(e) => setFormData({...formData, organizedBy: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Year" value={formData.year || ''} onChange={(e) => setFormData({...formData, year: e.target.value})} className="input-field" />
                </>
              )}
              {modalType === 'book' && (
                <>
                  <input type="text" placeholder="Book Name" value={formData.bookName || ''} onChange={(e) => setFormData({...formData, bookName: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Chapter" value={formData.chapter || ''} onChange={(e) => setFormData({...formData, chapter: e.target.value})} className="input-field" />
                  <input type="text" placeholder="ISBN" value={formData.isbn || ''} onChange={(e) => setFormData({...formData, isbn: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Publication Details" value={formData.publicationDetails || ''} onChange={(e) => setFormData({...formData, publicationDetails: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Year" value={formData.year || ''} onChange={(e) => setFormData({...formData, year: e.target.value})} className="input-field" />
                </>
              )}
              {modalType === 'seminar' && (
                <>
                  <input type="text" placeholder="Programme" value={formData.programme || ''} onChange={(e) => setFormData({...formData, programme: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Sponsored By" value={formData.sponsoredBy || ''} onChange={(e) => setFormData({...formData, sponsoredBy: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Organized By" value={formData.organizedBy || ''} onChange={(e) => setFormData({...formData, organizedBy: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Year" value={formData.year || ''} onChange={(e) => setFormData({...formData, year: e.target.value})} className="input-field" />
                  <select value={formData.attendedOrPresented || ''} onChange={(e) => setFormData({...formData, attendedOrPresented: e.target.value})} className="input-field">
                    <option value="">Select Type</option>
                    <option value="Attended">Attended</option>
                    <option value="Presented">Presented</option>
                  </select>
                  <input type="text" placeholder="Title of Paper" value={formData.titleOfPaper || ''} onChange={(e) => setFormData({...formData, titleOfPaper: e.target.value})} className="input-field" />
                </>
              )}
              {modalType === 'journal' && (
                <>
                  <input type="text" placeholder="Journal Name" value={formData.journalName || ''} onChange={(e) => setFormData({...formData, journalName: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Month/Year" value={formData.monthYear || ''} onChange={(e) => setFormData({...formData, monthYear: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Volume No" value={formData.volumeNo || ''} onChange={(e) => setFormData({...formData, volumeNo: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Issue No" value={formData.issueNo || ''} onChange={(e) => setFormData({...formData, issueNo: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Publisher" value={formData.publisher || ''} onChange={(e) => setFormData({...formData, publisher: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Place" value={formData.place || ''} onChange={(e) => setFormData({...formData, place: e.target.value})} className="input-field" />
                </>
              )}
              {modalType === 'project' && (
                <>
                  <input type="text" placeholder="Title" value={formData.title || ''} onChange={(e) => setFormData({...formData, title: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Principal Investigator" value={formData.principalInvestigator || ''} onChange={(e) => setFormData({...formData, principalInvestigator: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Sponsored By" value={formData.sponsoredBy || ''} onChange={(e) => setFormData({...formData, sponsoredBy: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Year" value={formData.year || ''} onChange={(e) => setFormData({...formData, year: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Sanctioned Amount" value={formData.sanctionedAmount || ''} onChange={(e) => setFormData({...formData, sanctionedAmount: e.target.value})} className="input-field" />
                </>
              )}
              {modalType === 'board' && (
                <>
                  <input type="text" placeholder="Institution Name" value={formData.institutionName || ''} onChange={(e) => setFormData({...formData, institutionName: e.target.value})} className="input-field" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="From" value={formData.from || ''} onChange={(e) => setFormData({...formData, from: e.target.value})} className="input-field" />
                    <input type="text" placeholder="To" value={formData.to || ''} onChange={(e) => setFormData({...formData, to: e.target.value})} className="input-field" />
                  </div>
                </>
              )}
              {modalType === 'countries' && (
                <>
                  <input type="text" placeholder="Institution Name" value={formData.institutionName || ''} onChange={(e) => setFormData({...formData, institutionName: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Purpose" value={formData.purpose || ''} onChange={(e) => setFormData({...formData, purpose: e.target.value})} className="input-field" />
                  <input type="text" placeholder="Year" value={formData.year || ''} onChange={(e) => setFormData({...formData, year: e.target.value})} className="input-field" />
                </>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={closeModal} className="btn-secondary">Cancel</button>
              <button
                onClick={() => {
                  if (editingId) {
                    const endpoints = {
                      'qualification': 'qualification',
                      'teaching': 'teaching-experience',
                      'position-college': 'position-college',
                      'position-outside': 'position-outside',
                      'programme': 'programme',
                      'book': 'book',
                      'seminar': 'seminar',
                      'journal': 'journal',
                      'project': 'project',
                      'board': 'board-studies',
                      'countries': 'country-visited'
                    };
                    handleUpdateItem(endpoints[modalType], editingId, formData);
                    closeModal();
                  } else {
                    const endpoints = {
                      'qualification': 'qualification',
                      'teaching': 'teaching-experience',
                      'position-college': 'position-college',
                      'position-outside': 'position-outside',
                      'programme': 'programme',
                      'book': 'book',
                      'seminar': 'seminar',
                      'journal': 'journal',
                      'project': 'project',
                      'board': 'board-studies',
                      'countries': 'country-visited'
                    };
                    handleAddItem(endpoints[modalType], formData);
                  }
                }}
                className="btn-primary"
              >
                {editingId ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          .no-print, .no-print * { display: none !important; }
          body * { visibility: visible; }
          .card { break-inside: avoid; margin-bottom: 20px; box-shadow: none; border: 1px solid #ddd; }
          .space-y-6 > * { break-inside: avoid; }
        }
      `}</style>
    </Layout>
  );
}