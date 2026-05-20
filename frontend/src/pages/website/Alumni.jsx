import { useState, useEffect } from 'react';
import { GraduationCap, User, Mail, Phone, Building2, Briefcase, MapPin, Calendar, Send, CheckCircle, Home, Award, Users } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function Alumni() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    batch: '',
    department: '',
    course: 'UG',
    address: '',
    presentStatus: '',
    degreeName: '',
    collegeUniversity: '',
    currentCompany: '',
    designation: '',
    workLocation: '',
    businessName: '',
    businessType: '',
    businessLocation: ''
  });
  const [departments, setDepartments] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 40 }, (_, i) => currentYear - i);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await api.get('/departments');
        if (response.data && Array.isArray(response.data)) {
          setDepartments(response.data.map(d => d.name));
        }
      } catch (error) {
        console.error('Error fetching departments:', error);
      }
    };
    fetchDepartments();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone Number is required';
    if (!formData.batch) newErrors.batch = 'Batch is required';
    if (!formData.department) newErrors.department = 'Department is required';
    if (!formData.course) newErrors.course = 'Course is required';
    if (!formData.presentStatus) newErrors.presentStatus = 'Present Status is required';

    if (formData.presentStatus === 'Higher Studies') {
      if (!formData.degreeName.trim()) newErrors.degreeName = 'Degree Name is required';
      if (!formData.collegeUniversity.trim()) newErrors.collegeUniversity = 'College/University Name is required';
    }

    if (formData.presentStatus === 'Working') {
      if (!formData.currentCompany.trim()) newErrors.currentCompany = 'Company Name is required';
      if (!formData.designation.trim()) newErrors.designation = 'Designation is required';
      if (!formData.workLocation.trim()) newErrors.workLocation = 'Work Location is required';
    }

    if (formData.presentStatus === 'Entrepreneur') {
      if (!formData.businessName.trim()) newErrors.businessName = 'Business Name is required';
      if (!formData.businessType.trim()) newErrors.businessType = 'Business Type is required';
      if (!formData.businessLocation.trim()) newErrors.businessLocation = 'Business Location is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      await api.post('/alumni', formData);
      setSubmitted(true);
      toast.success('Registration submitted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const renderHigherStudiesFields = () => (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Award className="w-4 h-4 inline mr-1" /> Degree Name *
        </label>
        <input
          type="text"
          name="degreeName"
          value={formData.degreeName}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.degreeName ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="e.g., M.Sc., MBA, Ph.D."
        />
        {errors.degreeName && <p className="text-red-500 text-sm mt-1">{errors.degreeName}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Building2 className="w-4 h-4 inline mr-1" /> College / University Name *
        </label>
        <input
          type="text"
          name="collegeUniversity"
          value={formData.collegeUniversity}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.collegeUniversity ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="College/University name"
        />
        {errors.collegeUniversity && <p className="text-red-500 text-sm mt-1">{errors.collegeUniversity}</p>}
      </div>
    </div>
  );

  const renderWorkingFields = () => (
    <>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Building2 className="w-4 h-4 inline mr-1" /> Current Company Name *
          </label>
          <input
            type="text"
            name="currentCompany"
            value={formData.currentCompany}
            onChange={handleChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.currentCompany ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="Company name"
          />
          {errors.currentCompany && <p className="text-red-500 text-sm mt-1">{errors.currentCompany}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Briefcase className="w-4 h-4 inline mr-1" /> Designation / Job Role *
          </label>
          <input
            type="text"
            name="designation"
            value={formData.designation}
            onChange={handleChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.designation ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="Your role"
          />
          {errors.designation && <p className="text-red-500 text-sm mt-1">{errors.designation}</p>}
        </div>
      </div>
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <MapPin className="w-4 h-4 inline mr-1" /> Work Location (City / Country) *
        </label>
        <input
          type="text"
          name="workLocation"
          value={formData.workLocation}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.workLocation ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="City, Country"
        />
        {errors.workLocation && <p className="text-red-500 text-sm mt-1">{errors.workLocation}</p>}
      </div>
    </>
  );

  const renderEntrepreneurFields = () => (
    <>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Building2 className="w-4 h-4 inline mr-1" /> Business Name *
          </label>
          <input
            type="text"
            name="businessName"
            value={formData.businessName}
            onChange={handleChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.businessName ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="Business name"
          />
          {errors.businessName && <p className="text-red-500 text-sm mt-1">{errors.businessName}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Briefcase className="w-4 h-4 inline mr-1" /> Business Type / Industry *
          </label>
          <input
            type="text"
            name="businessType"
            value={formData.businessType}
            onChange={handleChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.businessType ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="e.g., IT, Retail, Manufacturing"
          />
          {errors.businessType && <p className="text-red-500 text-sm mt-1">{errors.businessType}</p>}
        </div>
      </div>
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <MapPin className="w-4 h-4 inline mr-1" /> Business Location *
        </label>
        <input
          type="text"
          name="businessLocation"
          value={formData.businessLocation}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.businessLocation ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="City, Country"
        />
        {errors.businessLocation && <p className="text-red-500 text-sm mt-1">{errors.businessLocation}</p>}
      </div>
    </>
  );

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-indigo-900 py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Alumni Registration</h1>
          </div>
        </div>
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Registration Successful!</h2>
            <p className="text-gray-600 mb-6">
              Thank you for registering as an alumni. Your registration has been submitted successfully. 
              We will verify your details and update your profile.
            </p>
            <button
              onClick={() => { setSubmitted(false); setFormData({
                name: '', email: '', phone: '', batch: '', department: '', course: 'UG', 
                address: '', presentStatus: '', degreeName: '', collegeUniversity: '', 
                currentCompany: '', designation: '', workLocation: '', 
                businessName: '', businessType: '', businessLocation: ''
              }); setErrors({});}}
              className="text-indigo-600 font-medium hover:underline"
            >
              Register Another Alumni
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-indigo-900 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Alumni Registration</h1>
          <p className="text-white/80 max-w-2xl mx-auto">
            Join our alumni network and stay connected with your alma mater
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="w-4 h-4 inline mr-1" /> Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter your full name"
                  />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" /> Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter your email"
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" /> Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter phone number"
                  />
                  {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <GraduationCap className="w-4 h-4 inline mr-1" /> Course *
                  </label>
                  <select
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.course ? 'border-red-500' : 'border-gray-300'}`}
                  >
                    <option value="UG">UG</option>
                    <option value="PG">PG</option>
                  </select>
                  {errors.course && <p className="text-red-500 text-sm mt-1">{errors.course}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" /> Batch *
                  </label>
                  <input
                    type="text"
                    name="batch"
                    value={formData.batch}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.batch ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="e.g., 2002 - 2004"
                  />
                  {errors.batch && <p className="text-red-500 text-sm mt-1">{errors.batch}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Building2 className="w-4 h-4 inline mr-1" /> Department *
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${errors.department ? 'border-red-500' : 'border-gray-300'}`}
                  >
                    <option value="">Select Department</option>
                    {departments.length > 0 ? departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    )) : (
                      <>
                        <option value="Arts (English)">Arts (English)</option>
                        <option value="Arts (Tamil)">Arts (Tamil)</option>
                        <option value="Arts (History)">Arts (History)</option>
                        <option value="Commerce">Commerce</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Mathematics">Mathematics</option>
                        <option value="Physics">Physics</option>
                        <option value="Chemistry">Chemistry</option>
                      </>
                    )}
                  </select>
                  {errors.department && <p className="text-red-500 text-sm mt-1">{errors.department}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Home className="w-4 h-4 inline mr-1" /> Address
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={2}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter your address"
                  />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Present Status *</h3>
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  {['Higher Studies', 'Working', 'Homemaker', 'Yet to be Placed', 'Entrepreneur'].map(status => (
                    <label key={status} className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      formData.presentStatus === status ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                      <input
                        type="radio"
                        name="presentStatus"
                        value={status}
                        checked={formData.presentStatus === status}
                        onChange={handleChange}
                        className="w-4 h-4 text-indigo-600"
                      />
                      <span className="ml-3 font-medium">{status}</span>
                    </label>
                  ))}
                </div>
                {errors.presentStatus && <p className="text-red-500 text-sm mb-4">{errors.presentStatus}</p>}

                {formData.presentStatus === 'Higher Studies' && renderHigherStudiesFields()}
                {formData.presentStatus === 'Working' && renderWorkingFields()}
                {formData.presentStatus === 'Entrepreneur' && renderEntrepreneurFields()}
                
                {formData.presentStatus === 'Homemaker' && (
                  <div className="p-4 bg-gray-50 rounded-lg text-gray-600">
                    <p>Thank you for your submission. Please update us if your status changes in the future.</p>
                  </div>
                )}
                
                {formData.presentStatus === 'Yet to be Placed' && (
                  <div className="p-4 bg-gray-50 rounded-lg text-gray-600">
                    <p>We will notify you about placement opportunities. Please keep your contact details updated.</p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-indigo-600 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-indigo-700"
              >
                {submitting ? (
                  <>Processing...</>
                ) : (
                  <><Send className="w-5 h-5" /> Submit Registration</>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
