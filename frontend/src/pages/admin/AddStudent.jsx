import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';

export default function AddStudent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [departments, setDepartments] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [academicYears, setAcademicYears] = useState([]);
  const [branches, setBranches] = useState([]);
  const [showNewAcademicYear, setShowNewAcademicYear] = useState(false);
  const [showNewBranch, setShowNewBranch] = useState(false);
  
  const [formData, setFormData] = useState({
    salutation: 'Selvan',
    photo: null,
    emis: { hasEmis: false, emisNo: '' },
    name: '',
    dob: '',
    gender: 'Male',
    bloodGroup: '',
    religion: '',
    community: '',
    caste: '',
    communityCertificateNo: '',
    aadhaar: '',
    specialAdmission: { hasSpecialAdmission: false, quotaDescription: '' },
    firstGraduate: { isFirstGraduate: false, certificateNo: '' },
    fatherName: '',
    fatherOccupation: '',
    motherName: '',
    motherOccupation: '',
    annualIncome: '',
    incomeCertificateNo: '',
    guardian: '',
    studentMobile: '',
    parentMobile: '',
    email: '',
    communicationAddress: {
      state: 'Tamil Nadu',
      locationType: 'Rural',
      district: '',
      taluk: '',
      village: '',
      town: '',
      wardNumber: '',
      address: '',
      pincode: ''
    },
    academicYear: '',
    courseType: 'UG',
    course: '',
    branch: '',
    department: '',
    dateOfAdmission: '',
    admissionType: 'Government Quota',
    studentStatus: 'studying in institute',
    registerNo: '',
    rollNo: '',
    yearOfStudy: '',
    umisNo: ''
  });

  useEffect(() => {
    fetchDepartments();
    fetchAcademicYears();
    fetchBranches();
    if (id) {
      setIsEdit(true);
      fetchStudent();
    }
  }, [id]);

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAcademicYears = async () => {
    try {
      const { data } = await api.get('/students');
      const years = [...new Set(data.students?.map(s => s.academicYear).filter(Boolean))];
      setAcademicYears(years);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchBranches = async () => {
    try {
      const { data } = await api.get('/students');
      const branchList = [...new Set(data.students?.map(s => s.branch).filter(Boolean))];
      setBranches(branchList);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudent = async () => {
    try {
      const { data } = await api.get(`/students`);
      const student = data.students?.find(s => s.registerNo === id || s._id === id);
      if (student) {
        setFormData({
          ...student,
          emis: student.emis || { hasEmis: false, emisNo: '' },
          specialAdmission: student.specialAdmission || { hasSpecialAdmission: false, quotaDescription: '' },
          firstGraduate: student.firstGraduate || { isFirstGraduate: false, certificateNo: '' },
          communicationAddress: student.communicationAddress || {
            state: 'Tamil Nadu',
            locationType: 'Rural',
            district: '',
            taluk: '',
            village: '',
            town: '',
            wardNumber: '',
            address: '',
            pincode: ''
          },
          dob: student.dob?.split('T')[0] || '',
          dateOfAdmission: student.dateOfAdmission?.split('T')[0] || '',
          bloodGroup: student.bloodGroup || '',
          religion: student.religion || '',
          community: student.community || '',
          caste: student.caste || '',
          communityCertificateNo: student.communityCertificateNo || '',
          fatherOccupation: student.fatherOccupation || '',
          motherOccupation: student.motherOccupation || '',
          annualIncome: student.annualIncome || '',
          incomeCertificateNo: student.incomeCertificateNo || '',
          guardian: student.guardian || '',
          rollNo: student.rollNo || '',
          umisNo: student.umisNo || '',
          yearOfStudy: student.yearOfStudy || '',
          department: student.department?._id || ''
        });
        if (student.photo) setPhotoPreview(`/${student.photo}`);
      }
    } catch (error) {
      toast.error('Failed to fetch student');
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Photo must be less than 2MB');
        return;
      }
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        toast.error('Only JPG and PNG formats allowed');
        return;
      }
      setFormData({ ...formData, photo: file });
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const validateForm = () => {
    if (formData.communityCertificateNo && !/^TN[0-9]{11}$/.test(formData.communityCertificateNo)) {
      toast.error('Community Certificate must be TN followed by 11 digits');
      return false;
    }
    if (formData.incomeCertificateNo && !/^TN[0-9]{11}$/.test(formData.incomeCertificateNo)) {
      toast.error('Income Certificate must be TN followed by 11 digits');
      return false;
    }
    if (formData.firstGraduate.isFirstGraduate && !/^TN[0-9]{12}$/.test(formData.firstGraduate.certificateNo)) {
      toast.error('First Graduate Certificate must be TN followed by 12 digits');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'photo') {
          // Only append photo if it's a File object
          if (formData.photo instanceof File) {
            submitData.append('photo', formData.photo);
          }
        } else if (typeof formData[key] === 'object' && formData[key] !== null) {
          submitData.append(key, JSON.stringify(formData[key]));
        } else if (formData[key] !== null && formData[key] !== undefined) {
          submitData.append(key, formData[key]);
        }
      });

      if (isEdit) {
        await api.put(`/students/${id}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Student updated successfully');
      } else {
        await api.post('/students', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Student added successfully');
      }
      navigate('/admin/students');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save student');
    }
  };

  return (
    <Layout>
      <div className="space-y-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold">{isEdit ? 'Edit Student' : 'Add New Student'}</h1>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* MODULE 1: PHOTO UPLOAD */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Photo Upload</h2>
            <div className="flex items-center gap-6">
              {photoPreview && (
                <div className="relative">
                  <img src={photoPreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg border-2" />
                  <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1">
                    <Check className="w-5 h-5" />
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold mb-2">Upload Student Photo *</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={handlePhotoChange}
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-1">JPG or PNG, Max 2MB</p>
                {photoPreview && (
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <Check className="w-4 h-4" /> Photo uploaded successfully
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* GENERAL INFORMATION */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">General Information</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Salutation *</label>
                <select value={formData.salutation} onChange={(e) => setFormData({...formData, salutation: e.target.value})} className="input-field" required>
                  <option>Thiru</option>
                  <option>Thirumathi</option>
                  <option>Selvan</option>
                  <option>Selvi</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Full Name *</label>
                <input type="text" placeholder="Enter full name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input-field" required />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Date of Birth *</label>
                <input type="date" value={formData.dob} onChange={(e) => setFormData({...formData, dob: e.target.value})} className="input-field" required />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Gender *</label>
                <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})} className="input-field" required>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Blood Group</label>
                <select value={formData.bloodGroup} onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})} className="input-field">
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Religion</label>
                <select value={formData.religion} onChange={(e) => setFormData({...formData, religion: e.target.value})} className="input-field">
                  <option value="">Select Religion</option>
                  <option value="Hindu">Hindu</option>
                  <option value="Muslim">Muslim</option>
                  <option value="Christian">Christian</option>
                  <option value="Sikh">Sikh</option>
                  <option value="Buddhist">Buddhist</option>
                  <option value="Jain">Jain</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Community</label>
                <select value={formData.community} onChange={(e) => setFormData({...formData, community: e.target.value})} className="input-field">
                  <option value="">Select Community</option>
                  <option value="OC">OC (Open Category)</option>
                  <option value="BC">BC (Backward Class)</option>
                  <option value="MBC">MBC (Most Backward Class)</option>
                  <option value="SC">SC (Scheduled Caste)</option>
                  <option value="ST">ST (Scheduled Tribe)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Caste</label>
                <input type="text" placeholder="Enter caste" value={formData.caste} onChange={(e) => setFormData({...formData, caste: e.target.value})} className="input-field" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Community Certificate No</label>
                <input 
                  type="text" 
                  placeholder="TNXXXXXXXXXXXX" 
                  value={formData.communityCertificateNo} 
                  onChange={(e) => setFormData({...formData, communityCertificateNo: e.target.value})} 
                  className="input-field"
                  maxLength="13"
                  pattern="^TN[0-9]{11}$"
                />
                <p className="text-xs text-gray-500">Format: TN + 11 digits</p>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Aadhaar Number *</label>
                <input type="text" placeholder="12 digits" value={formData.aadhaar} onChange={(e) => setFormData({...formData, aadhaar: e.target.value})} className="input-field" required maxLength="12" pattern="[0-9]{12}" />
              </div>
            </div>
          </div>

          {/* MODULE 3: EMIS NUMBER */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">EMIS Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Do you have EMIS Number? *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input 
                      type="radio" 
                      checked={formData.emis.hasEmis === true} 
                      onChange={() => setFormData({...formData, emis: {hasEmis: true, emisNo: ''}})} 
                    />
                    <span>Yes</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input 
                      type="radio" 
                      checked={formData.emis.hasEmis === false} 
                      onChange={() => setFormData({...formData, emis: {hasEmis: false, emisNo: ''}})} 
                    />
                    <span>No</span>
                  </label>
                </div>
              </div>
              
              {formData.emis.hasEmis && (
                <div>
                  <label className="block text-sm font-semibold mb-2">EMIS Number *</label>
                  <input 
                    type="text" 
                    placeholder="Enter EMIS Number" 
                    value={formData.emis.emisNo}
                    onChange={(e) => setFormData({...formData, emis: {...formData.emis, emisNo: e.target.value}})}
                    className="input-field"
                    required
                  />
                </div>
              )}
            </div>
          </div>

          {/* MODULE 4: SPECIAL ADMISSION QUOTA */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Special Admission Quota</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Did you come under any Special Admission Quota? *</label>
                <select 
                  value={formData.specialAdmission.hasSpecialAdmission} 
                  onChange={(e) => setFormData({...formData, specialAdmission: {hasSpecialAdmission: e.target.value === 'true', quotaDescription: ''}})}
                  className="input-field"
                >
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </div>
              
              {formData.specialAdmission.hasSpecialAdmission && (
                <div>
                  <label className="block text-sm font-semibold mb-2">Quota Description *</label>
                  <textarea 
                    placeholder="Describe the special admission quota"
                    value={formData.specialAdmission.quotaDescription}
                    onChange={(e) => setFormData({...formData, specialAdmission: {...formData.specialAdmission, quotaDescription: e.target.value}})}
                    className="input-field"
                    rows="3"
                    required
                  />
                </div>
              )}
            </div>
          </div>

          {/* MODULE 5: FIRST GRADUATE */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">First Graduate Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Is the student the First Graduate in the family? *</label>
                <select 
                  value={formData.firstGraduate.isFirstGraduate} 
                  onChange={(e) => setFormData({...formData, firstGraduate: {isFirstGraduate: e.target.value === 'true', certificateNo: ''}})}
                  className="input-field"
                >
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </div>
              
              {formData.firstGraduate.isFirstGraduate && (
                <div>
                  <label className="block text-sm font-semibold mb-2">First Graduate Certificate Number *</label>
                  <input 
                    type="text" 
                    placeholder="TNXXXXXXXXXXXX (14 characters)"
                    value={formData.firstGraduate.certificateNo}
                    onChange={(e) => setFormData({...formData, firstGraduate: {...formData.firstGraduate, certificateNo: e.target.value}})}
                    className="input-field"
                    maxLength="14"
                    pattern="^TN[0-9]{12}$"
                    required
                  />
                  <p className="text-xs text-gray-500">Format: TN + 12 digits</p>
                </div>
              )}
            </div>
          </div>

          {/* MODULE 6: FAMILY & INCOME DETAILS */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Family & Income Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Father Name *</label>
                <input type="text" placeholder="Enter father name" value={formData.fatherName} onChange={(e) => setFormData({...formData, fatherName: e.target.value})} className="input-field" required />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Father Occupation</label>
                <input type="text" placeholder="Enter occupation" value={formData.fatherOccupation} onChange={(e) => setFormData({...formData, fatherOccupation: e.target.value})} className="input-field" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Mother Name *</label>
                <input type="text" placeholder="Enter mother name" value={formData.motherName} onChange={(e) => setFormData({...formData, motherName: e.target.value})} className="input-field" required />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Mother Occupation</label>
                <input type="text" placeholder="Enter occupation" value={formData.motherOccupation} onChange={(e) => setFormData({...formData, motherOccupation: e.target.value})} className="input-field" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Annual Income</label>
                <input type="number" placeholder="Enter annual income" value={formData.annualIncome} onChange={(e) => setFormData({...formData, annualIncome: e.target.value})} className="input-field" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Income Certificate Number</label>
                <input 
                  type="text" 
                  placeholder="TNXXXXXXXXXXXX"
                  value={formData.incomeCertificateNo}
                  onChange={(e) => setFormData({...formData, incomeCertificateNo: e.target.value})}
                  className="input-field"
                  maxLength="13"
                  pattern="^TN[0-9]{11}$"
                />
                <p className="text-xs text-gray-500">Format: TN + 11 digits</p>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Guardian (if any)</label>
                <input type="text" placeholder="Enter guardian name" value={formData.guardian} onChange={(e) => setFormData({...formData, guardian: e.target.value})} className="input-field" />
              </div>
            </div>
          </div>

          {/* CONTACT INFORMATION */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Contact Information</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Student Mobile *</label>
                <input type="tel" placeholder="10-digit number" value={formData.studentMobile} onChange={(e) => setFormData({...formData, studentMobile: e.target.value})} className="input-field" pattern="[0-9]{10}" required />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Parent Mobile *</label>
                <input type="tel" placeholder="10-digit number" value={formData.parentMobile} onChange={(e) => setFormData({...formData, parentMobile: e.target.value})} className="input-field" pattern="[0-9]{10}" required />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Email *</label>
                <input type="email" placeholder="email@example.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="input-field" required />
              </div>
            </div>
          </div>

          {/* MODULE 7: LOCATION TYPE */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Address Details</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">State *</label>
                  <input type="text" value={formData.communicationAddress.state} onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, state: e.target.value}})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-2">Location Type *</label>
                  <select 
                    value={formData.communicationAddress.locationType} 
                    onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, locationType: e.target.value}})}
                    className="input-field"
                    required
                  >
                    <option value="Rural">Rural</option>
                    <option value="Urban">Urban</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">District *</label>
                  <input type="text" placeholder="Enter district" value={formData.communicationAddress.district} onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, district: e.target.value}})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-2">Taluk *</label>
                  <input type="text" placeholder="Enter taluk" value={formData.communicationAddress.taluk} onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, taluk: e.target.value}})} className="input-field" required />
                </div>
                
                {formData.communicationAddress.locationType === 'Rural' ? (
                  <div>
                    <label className="block text-sm font-semibold mb-2">Village *</label>
                    <input type="text" placeholder="Enter village" value={formData.communicationAddress.village} onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, village: e.target.value}})} className="input-field" required />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Town/City *</label>
                      <input type="text" placeholder="Enter town/city" value={formData.communicationAddress.town} onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, town: e.target.value}})} className="input-field" required />
                    </div>
                  </>
                )}
              </div>
              
              {formData.communicationAddress.locationType === 'Urban' && (
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Ward Number</label>
                    <input type="text" placeholder="Enter ward number" value={formData.communicationAddress.wardNumber} onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, wardNumber: e.target.value}})} className="input-field" />
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Address *</label>
                  <textarea placeholder="Enter complete address" value={formData.communicationAddress.address} onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, address: e.target.value}})} className="input-field" rows="3" required />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-2">PIN Code *</label>
                  <input type="text" placeholder="6-digit PIN" value={formData.communicationAddress.pincode} onChange={(e) => setFormData({...formData, communicationAddress: {...formData.communicationAddress, pincode: e.target.value}})} className="input-field" pattern="[0-9]{6}" maxLength="6" required />
                </div>
              </div>
            </div>
          </div>

          {/* MODULE 8, 9, 10, 11: ACADEMIC INFORMATION */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Academic Information</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Academic Year *</label>
                {showNewAcademicYear ? (
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="2024-2025" 
                      value={formData.academicYear} 
                      onChange={(e) => setFormData({...formData, academicYear: e.target.value})} 
                      className="input-field" 
                      required 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowNewAcademicYear(false)} 
                      className="btn-secondary px-4"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <select 
                      value={formData.academicYear} 
                      onChange={(e) => {
                        if (e.target.value === 'new') {
                          setShowNewAcademicYear(true);
                          setFormData({...formData, academicYear: ''});
                        } else {
                          setFormData({...formData, academicYear: e.target.value});
                        }
                      }} 
                      className="input-field" 
                      required
                    >
                      <option value="">Select Academic Year</option>
                      {academicYears.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                      <option value="new">+ Add New</option>
                    </select>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Course Type *</label>
                <select value={formData.courseType} onChange={(e) => setFormData({...formData, courseType: e.target.value, yearOfStudy: ''})} className="input-field" required>
                  <option value="UG">UG (Under Graduate)</option>
                  <option value="PG">PG (Post Graduate)</option>
                  <option value="Diploma">Diploma</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Course *</label>
                <select value={formData.course} onChange={(e) => setFormData({...formData, course: e.target.value})} className="input-field" required>
                  <option value="">Select Course</option>
                  <option value="B.Sc">B.Sc</option>
                  <option value="B.Com">B.Com</option>
                  <option value="B.A">B.A</option>
                  <option value="BBA">BBA</option>
                  <option value="BCA">BCA</option>
                  <option value="M.Sc">M.Sc</option>
                  <option value="M.Com">M.Com</option>
                  <option value="M.A">M.A</option>
                  <option value="MBA">MBA</option>
                  <option value="MCA">MCA</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Branch *</label>
                {showNewBranch ? (
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g., Computer Science" 
                      value={formData.branch} 
                      onChange={(e) => setFormData({...formData, branch: e.target.value})} 
                      className="input-field" 
                      required 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowNewBranch(false)} 
                      className="btn-secondary px-4"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <select 
                      value={formData.branch} 
                      onChange={(e) => {
                        if (e.target.value === 'new') {
                          setShowNewBranch(true);
                          setFormData({...formData, branch: ''});
                        } else {
                          setFormData({...formData, branch: e.target.value});
                        }
                      }} 
                      className="input-field" 
                      required
                    >
                      <option value="">Select Branch</option>
                      {branches.map(branch => (
                        <option key={branch} value={branch}>{branch}</option>
                      ))}
                      <option value="new">+ Add New</option>
                    </select>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Department</label>
                <select value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} className="input-field">
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept._id} value={dept._id}>{dept.branch}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Year of Study *</label>
                <select value={formData.yearOfStudy} onChange={(e) => setFormData({...formData, yearOfStudy: e.target.value})} className="input-field" required>
                  <option value="">Select Year</option>
                  {formData.courseType === 'UG' || formData.courseType === 'Diploma' ? (
                    <>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                    </>
                  ) : (
                    <>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                    </>
                  )}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Date of Admission *</label>
                <input type="date" value={formData.dateOfAdmission} onChange={(e) => setFormData({...formData, dateOfAdmission: e.target.value})} className="input-field" required />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Type of Admission *</label>
                <select value={formData.admissionType} onChange={(e) => setFormData({...formData, admissionType: e.target.value})} className="input-field" required>
                  <option value="Government Quota">Government Quota</option>
                  <option value="Management Quota">Management Quota</option>
                  <option value="Lateral Entry">Lateral Entry</option>
                  <option value="Transfer">Transfer</option>
                  <option value="Others">Others</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Student Status *</label>
                <select value={formData.studentStatus} onChange={(e) => setFormData({...formData, studentStatus: e.target.value})} className="input-field" required>
                  <option value="studying in institute">Studying in Institute</option>
                  <option value="long absent">Long Absent</option>
                  <option value="discontinued">Discontinued</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Register Number *</label>
                <input type="text" placeholder="e.g., 24CSC001" value={formData.registerNo} onChange={(e) => setFormData({...formData, registerNo: e.target.value})} className="input-field" required />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Roll Number</label>
                <input type="text" placeholder="Enter roll number" value={formData.rollNo} onChange={(e) => setFormData({...formData, rollNo: e.target.value})} className="input-field" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">UMIS Number</label>
                <input type="text" placeholder="Enter UMIS number" value={formData.umisNo} onChange={(e) => setFormData({...formData, umisNo: e.target.value})} className="input-field" />
              </div>
            </div>
          </div>

          {/* FORM ACTIONS */}
          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => navigate('/admin/students')} className="btn-secondary px-8 py-3">
              Cancel
            </button>
            <button type="submit" className="btn-primary px-8 py-3">
              {isEdit ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
