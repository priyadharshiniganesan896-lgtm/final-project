import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { patterns, messages } from '../../utils/validation';

export default function LibrarianProfile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    designation: 'Librarian',
    email: '',
    phone: '',
    dob: '',
    residentialAddress: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setFormData({
        name: data.name || '',
        designation: data.designation || 'Librarian',
        email: data.email || '',
        phone: data.phone || '',
        dob: data.dob ? data.dob.split('T')[0] : '',
        residentialAddress: data.residentialAddress || data.address || ''
      });
      setPreview(data.photo ? `http://localhost:5000/${data.photo}` : '');
    } catch (error) {
      console.error(error);
      toast.error('Failed to load profile');
    }
  };

  const validateField = (name, value) => {
    if (name === 'name' && value && !patterns.name.test(value)) return messages.name;
    if (name === 'email' && value && !patterns.email.test(value)) return messages.email;
    if (name === 'phone' && value && !patterns.phone.test(value)) return messages.phone;
    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      phone: validateField('phone', formData.phone)
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    try {
      setLoading(true);
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('designation', formData.designation);
      submitData.append('email', formData.email);
      submitData.append('phone', formData.phone);
      submitData.append('dob', formData.dob);
      submitData.append('address', formData.residentialAddress);
      submitData.append('residentialAddress', formData.residentialAddress);
      if (photoFile) submitData.append('photo', photoFile);

      const { data } = await api.put('/auth/profile', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (data?.user) {
        updateUser({
          ...user,
          ...data.user
        });
      }

      toast.success('Profile updated successfully');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Librarian Profile</h1>
          <button
            type="button"
            onClick={() => navigate('/librarian/profile/print')}
            className="btn-secondary"
          >
            Print Profile
          </button>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Name</label>
              <input name="name" value={formData.name} onChange={handleChange} className="input-field" required />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">User ID</label>
              <input value={user?.userId || ''} className="input-field bg-gray-100" readOnly />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Designation</label>
              <input name="designation" value={formData.designation} onChange={handleChange} className="input-field" />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Email</label>
              <input name="email" type="email" value={formData.email} onChange={handleChange} className="input-field" required />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Phone</label>
              <input name="phone" value={formData.phone} onChange={handleChange} className="input-field" />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Date of Birth</label>
              <input name="dob" type="date" value={formData.dob} onChange={handleChange} className="input-field" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">Residential Address</label>
              <textarea
                name="residentialAddress"
                value={formData.residentialAddress}
                onChange={handleChange}
                className="input-field"
                rows="3"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">Profile Photo</label>
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="input-field" />
            </div>
          </div>

          {preview && (
            <div className="flex justify-center">
              <img src={preview} alt="Profile preview" className="w-40 h-40 rounded-full object-cover border-4 border-blue-500" />
            </div>
          )}

          <div className="flex gap-3">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => navigate('/librarian/dashboard')}>
              Back
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

