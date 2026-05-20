import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Key, Lock, AlertCircle, CheckCircle, Mail } from 'lucide-react';

export default function ChangePassword() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    userId: user?.userId || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setMessage({ type: '', text: '' });
  };

  const handleSendOTP = async () => {
    setMessage({ type: '', text: '' });
    setSendingOTP(true);
    try {
      const res = await api.post('/auth/recover-credentials', { email: user?.email });
      setMessage({ type: 'success', text: 'Temporary password sent to your email successfully!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to send temporary password'
      });
    } finally {
      setSendingOTP(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.currentPassword) {
      setMessage({ type: 'error', text: 'Temporary password is required' });
      return;
    }

    if (!formData.newPassword || formData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters long' });
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        userId: formData.userId,
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      };

      const res = await api.post('/auth/forgot-password', payload);

      setMessage({ type: 'success', text: 'Password changed successfully! You can use it on your next login.' });
      setFormData({
        userId: user?.userId || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update credentials'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-100 rounded-xl">
            <Key className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Change Password</h1>
            <p className="text-sm text-gray-500">Securely update your login credentials</p>
          </div>
        </div>

        {message.text && (
          <div
            className={`flex items-center gap-2 p-4 rounded-lg mb-6 ${
              message.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Step 1: Send OTP */}
        <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Step 1: Get Temporary Password</h3>
          <p className="text-sm text-gray-600 mb-4">
            Click the button below to receive a temporary password in your registered email ({user?.email}).
          </p>
          <button
            onClick={handleSendOTP}
            disabled={sendingOTP}
            className="flex items-center gap-2 bg-gray-800 text-white py-2 px-4 rounded hover:bg-gray-900 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow"
          >
            <Mail className="w-4 h-4" />
            {sendingOTP ? 'Sending Email...' : 'Send Temporary Password'}
          </button>
        </div>

        {/* Step 2: Change Password Form */}
        <form onSubmit={handleSubmit} className="space-y-6 border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Step 2: Enter New Credentials</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Temporary Password (sent to email) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="password"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Enter temporary password"
                className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            </div>
          </div>

          <div className="space-y-6 pt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Enter new password"
                  className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm new password"
                  className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Changing Password...' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
