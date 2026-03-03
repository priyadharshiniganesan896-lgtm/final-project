import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { GraduationCap, Lock, Mail, UserCircle } from 'lucide-react';
import { patterns, messages } from '../utils/validation';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '', role: 'admin' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateField = (name, value) => {
    if (name === 'email' && value) {
      if (formData.role === 'student') {
        return !patterns.registerNo.test(value) ? messages.registerNo : '';
      } else {
        return !patterns.email.test(value) ? messages.email : '';
      }
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  const handleRoleChange = (e) => {
    const role = e.target.value;
    setFormData({ ...formData, role, email: '' });
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (errors.email) {
      toast.error('Please fix validation errors');
      return;
    }
    
    setLoading(true);

    try {
      const user = await login(formData);
      toast.success('Login successful!');
      
      const routes = {
        admin: '/admin/dashboard',
        faculty: '/faculty/dashboard',
        student: '/student/dashboard',
        librarian: '/librarian/dashboard'
      };
      
      navigate(routes[user.role]);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border-2 border-gray-200">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-900 rounded-2xl mb-4 shadow-lg">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">
              College ERP
            </h1>
            <p className="text-gray-600 mt-2 font-medium">Welcome back! Please sign in</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
              <div className="relative">
                <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={formData.role}
                  onChange={handleRoleChange}
                  className="input-field pl-10 appearance-none cursor-pointer"
                  required
                >
                  <option value="admin">Admin</option>
                  <option value="faculty">Staff</option>
                  <option value="student">Student</option>
                  <option value="librarian">Librarian</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {formData.role === 'student' ? 'Register Number' : 'Email'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder={formData.role === 'student' ? 'Enter register number' : 'Enter email'}
                  required
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-field pl-10"
                  placeholder="Enter password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 text-lg font-semibold shadow-xl"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-gray-100 rounded-xl border-2 border-gray-300">
            <p className="text-xs text-gray-700 text-center font-medium">
              <span className="font-bold text-blue-900">Default Admin:</span> admin@gmail.com / admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
