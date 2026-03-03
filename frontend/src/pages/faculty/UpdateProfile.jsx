import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { patterns, messages } from '../../utils/validation';

export default function UpdateProfile() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    designation: '',
    dob: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [currentPhoto, setCurrentPhoto] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateField = (name, value) => {
    switch(name) {
      case 'name':
        return value && !patterns.name.test(value) ? messages.name : '';
      case 'email':
        return value && !patterns.email.test(value) ? messages.email : '';
      case 'phone':
        return value && !patterns.phone.test(value) ? messages.phone : '';
      default:
        return '';
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setFormData({
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
        designation: data.designation || '',
        dob: data.dob ? data.dob.split('T')[0] : ''
      });
      setCurrentPhoto(data.photo || '');
    } catch (error) {
      alert('Failed to load profile');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const form = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) form.append(key, formData[key]);
      });
      if (photoFile) form.append('photo', photoFile);

      await api.put('/auth/profile', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Profile updated successfully');
      navigate('/faculty/dashboard');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Update Profile</h1>

        <form onSubmit={handleSubmit} className="card space-y-6">
          <div className="flex items-center gap-6">
            {currentPhoto && (
              <img src={`http://localhost:5000/${currentPhoto}`} alt="Current" className="w-24 h-24 rounded-full object-cover" />
            )}
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Profile Photo</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files[0])} 
                className="input-field" 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
              <input 
                type="text" 
                name="name"
                value={formData.name} 
                onChange={handleInputChange} 
                className="input-field" 
                required 
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
              <input 
                type="email" 
                name="email"
                value={formData.email} 
                onChange={handleInputChange} 
                className="input-field" 
                required 
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
              <input 
                type="tel" 
                name="phone"
                value={formData.phone} 
                onChange={handleInputChange} 
                className="input-field" 
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Designation</label>
              <input 
                type="text" 
                value={formData.designation} 
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })} 
                className="input-field" 
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth</label>
              <input 
                type="date" 
                value={formData.dob} 
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })} 
                className="input-field" 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
            <textarea 
              value={formData.address} 
              onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
              className="input-field" 
              rows="3"
            />
          </div>

          <div className="flex gap-4">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
            <button type="button" onClick={() => navigate('/faculty/dashboard')} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
