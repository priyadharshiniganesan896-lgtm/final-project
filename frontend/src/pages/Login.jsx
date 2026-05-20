import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { GraduationCap, Lock, Mail } from 'lucide-react';
import api from '../services/api';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value.trim() });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isForgotPassword) {
      if (!formData.email) {
        toast.error('Please enter your email ID');
        return;
      }
      
      setLoading(true);
      try {
        const { data } = await api.post('/auth/recover-credentials', { email: formData.email });
        toast.success(data.message || 'Credentials sent to your email');
        setIsForgotPassword(false);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to send credentials');
      } finally {
        setLoading(false);
      }
      return;
    }
    
    if (!formData.email || !formData.password) {
      toast.error('Please enter email/user ID and password');
      return;
    }
    
    setLoading(true);

    try {
      const user = await login(formData);
      toast.success('Login successful!');
      
      const routes = {
        admin: '/admin/dashboard',
        faculty: '/faculty/dashboard',
        hod: '/faculty/dashboard',
        student: '/student/dashboard',
        librarian: '/librarian/dashboard',
        activity_admin: '/activity-admin/dashboard'
      };
      
      navigate(routes[user.role] || '/student/dashboard');
    } catch (error) {
      toast.error('Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border-2 border-gray-200">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-2xl mb-4 shadow-lg">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">
              GASCV
            </h1>
            <p className="text-gray-600 mt-2 font-medium">
              {isForgotPassword ? 'Recover your credentials' : 'Welcome back! Please sign in'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {isForgotPassword ? 'Email Address' : 'Email or Staff/Student ID'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder={isForgotPassword ? "Enter your email ID" : "Enter email or user ID"}
                  required
                />
              </div>
            </div>

            {!isForgotPassword && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="input-field pl-10"
                    placeholder="Enter password"
                    required={!isForgotPassword}
                  />
                </div>
              </div>
            )}

            {!isForgotPassword && (
              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(true)}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                >
                  Forgot Username or password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 text-lg font-semibold shadow-xl"
            >
              {loading ? (isForgotPassword ? 'Sending...' : 'Signing in...') : (isForgotPassword ? 'Send Credentials' : 'Sign In')}
            </button>
            
            {isForgotPassword && (
              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(false)}
                  className="text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Back to Login
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
