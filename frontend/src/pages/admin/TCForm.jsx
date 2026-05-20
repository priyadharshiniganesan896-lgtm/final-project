import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function TCForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const students = location.state?.students || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const student = students[currentIndex];
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [generatedTC, setGeneratedTC] = useState(null);

  const [formData, setFormData] = useState({
    studentId: student?._id,
    registerNo: student?.registerNo,
    umisNo: student?.umisNo ? String(student.umisNo).replace(/\D/g, '').slice(0, 10) : '',
    studentName: student?.name,
    studentNameTamil: '',
    fatherName: student?.fatherName,
    fatherNameTamil: '',
    motherName: student?.motherName,
    motherNameTamil: '',
    dateOfBirth: student?.dob,
    nationality: student?.nationality || 'Indian',
    nationalityTamil: 'இந்தியன்',
    religion: student?.religion || '',
    religionTamil: '',
    community: student?.community || '',
    communityTamil: '',
    sex: student?.gender || '',
    sexTamil: '',
    dateOfAdmission: student?.dateOfAdmission,
    classAdmitted: `${student?.course} ${student?.branch}`,
    classAdmittedTamil: '',
    classAtLeaving: `${student?.course} ${student?.branch}`,
    classAtLeavingTamil: '',
    courseOffered: `${student?.course} ${student?.branch}`,
    courseOfferedTamil: '',
    mediumOfInstruction: 'English',
    mediumOfInstructionTamil: 'ஆங்கிலம்',
    feesPaid: 'YES',
    feesPaidTamil: 'ஆம்',
    dateLeftCollege: '',
    reasonForLeaving: '',
    reasonForLeavingTamil: '',
    conduct: 'Good',
    conductTamil: 'நல்லது',
    remarks: '',
    collegeLogo: null
  });

  const [logoPreview, setLogoPreview] = useState(null);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({...formData, collegeLogo: file});
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      const payload = {
        studentId: student?._id || formData.studentId,
        ...formData,
        dateOfBirth: formData.dateOfBirth || formData.dob || '',
        dateLeftCollege: formData.dateLeftCollege || formData.dateOfLeaving || ''
      };

      Object.keys(payload).forEach(key => {
        if (payload[key] !== undefined && payload[key] !== null && payload[key] !== '') {
          formDataToSend.append(key, payload[key]);
        }
      });
      
      const { data } = await api.post('/tc', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setGeneratedTC(data.tc);
      setShowSuccessModal(true);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to generate TC';
      toast.error(message);
    }
  };

  const handleContinue = () => {
    setShowSuccessModal(false);
    if (currentIndex < students.length - 1) {
      setCurrentIndex(currentIndex + 1);
      const nextStudent = students[currentIndex + 1];
      setFormData({
        ...formData,
        studentId: nextStudent._id,
        registerNo: nextStudent.registerNo,
        studentName: nextStudent.name,
        umisNo: nextStudent.umisNo ? String(nextStudent.umisNo).replace(/\D/g, '').slice(0, 10) : '',
        fatherName: nextStudent.fatherName,
        motherName: nextStudent.motherName,
        dateOfBirth: nextStudent.dob,
        dateOfAdmission: nextStudent.dateOfAdmission,
        classAtLeaving: `${nextStudent.course} ${nextStudent.branch}`
      });
    } else {
      navigate('/admin/tc/issued');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Transfer Certificate Form</h1>
          <p className="text-gray-600">Student {currentIndex + 1} of {students.length}</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-6">
          <div className="border-4 border-double border-gray-800 p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold">GOVERNMENT ARTS AND SCIENCE COLLEGE</h2>
              <p className="text-lg">TRANSFER CERTIFICATE</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">College Logo</label>
                  <input type="file" accept="image/*" onChange={handleLogoChange} className="input-field" />
                  {logoPreview && (
                    <div className="mt-2">
                      <img src={logoPreview} alt="Logo Preview" className="w-24 h-24 object-contain border-2 border-gray-300 rounded" />
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Register Number</label>
                  <input type="text" value={formData.registerNo} className="input-field" readOnly />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">UMIS Number (10 digits)</label>
                  <input
                    type="text"
                    value={formData.umisNo}
                    onChange={(e) => setFormData({ ...formData, umisNo: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="input-field"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Student Name (English)</label>
                  <input type="text" value={formData.studentName} onChange={(e) => setFormData({...formData, studentName: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Student Name (Tamil)</label>
                  <input type="text" value={formData.studentNameTamil} onChange={(e) => setFormData({...formData, studentNameTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Father Name (English)</label>
                  <input type="text" value={formData.fatherName} onChange={(e) => setFormData({...formData, fatherName: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Father Name (Tamil)</label>
                  <input type="text" value={formData.fatherNameTamil} onChange={(e) => setFormData({...formData, fatherNameTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Mother Name (English)</label>
                  <input type="text" value={formData.motherName} onChange={(e) => setFormData({...formData, motherName: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Mother Name (Tamil)</label>
                  <input type="text" value={formData.motherNameTamil} onChange={(e) => setFormData({...formData, motherNameTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Gender (English)</label>
                  <select value={formData.sex} onChange={(e) => setFormData({...formData, sex: e.target.value})} className="input-field" required>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Gender (Tamil)</label>
                  <select value={formData.sexTamil} onChange={(e) => setFormData({...formData, sexTamil: e.target.value})} className="input-field" required>
                    <option value="">தேர்ந்தெடு</option>
                    <option value="ஆண்">ஆண்</option>
                    <option value="பெண்">பெண்</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Date of Birth as entered in the Admission Register<br />
                    சேர்க்கை பதிவேட்டில் உள்ள பிறந்த தேதி
                  </label>
                  <input type="date" value={formData.dateOfBirth?.split('T')[0]} onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})} className="input-field" required />
                </div>
                <div></div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Nationality (English)</label>
                  <input type="text" value={formData.nationality} onChange={(e) => setFormData({...formData, nationality: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Nationality (Tamil)</label>
                  <input type="text" value={formData.nationalityTamil} onChange={(e) => setFormData({...formData, nationalityTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Religion (English)</label>
                  <input type="text" value={formData.religion} onChange={(e) => setFormData({...formData, religion: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Religion (Tamil)</label>
                  <input type="text" value={formData.religionTamil} onChange={(e) => setFormData({...formData, religionTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Community (English)</label>
                  <input type="text" value={formData.community} onChange={(e) => setFormData({...formData, community: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Community (Tamil)</label>
                  <input type="text" value={formData.communityTamil} onChange={(e) => setFormData({...formData, communityTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Course Offered (English)</label>
                  <input type="text" value={formData.courseOffered} onChange={(e) => setFormData({...formData, courseOffered: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Course Offered (Tamil)</label>
                  <input type="text" value={formData.courseOfferedTamil} onChange={(e) => setFormData({...formData, courseOfferedTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Date of Admission</label>
                  <input type="date" value={formData.dateOfAdmission?.split('T')[0]} onChange={(e) => setFormData({...formData, dateOfAdmission: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Last date HE/SHE attended classes in the College<br />
                    கல்லூரியில் கடைசியாக வகுப்பில் கலந்துகொண்ட தேதி
                  </label>
                  <input type="date" value={formData.dateLeftCollege} onChange={(e) => setFormData({...formData, dateLeftCollege: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Class at Leaving (English)</label>
                  <input type="text" value={formData.classAtLeaving} onChange={(e) => setFormData({...formData, classAtLeaving: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Class at Leaving (Tamil)</label>
                  <input type="text" value={formData.classAtLeavingTamil} onChange={(e) => setFormData({...formData, classAtLeavingTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Medium of Instruction (English)</label>
                  <input type="text" value={formData.mediumOfInstruction} onChange={(e) => setFormData({...formData, mediumOfInstruction: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Medium of Instruction (Tamil)</label>
                  <input type="text" value={formData.mediumOfInstructionTamil} onChange={(e) => setFormData({...formData, mediumOfInstructionTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Fees Paid (English)</label>
                  <select value={formData.feesPaid} onChange={(e) => setFormData({...formData, feesPaid: e.target.value})} className="input-field" required>
                    <option value="YES">YES</option>
                    <option value="NO">NO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Fees Paid (Tamil)</label>
                  <select value={formData.feesPaidTamil} onChange={(e) => setFormData({...formData, feesPaidTamil: e.target.value})} className="input-field" required>
                    <option value="ஆம்">ஆம்</option>
                    <option value="இல்லை">இல்லை</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Conduct (English)</label>
                  <select value={formData.conduct} onChange={(e) => setFormData({...formData, conduct: e.target.value})} className="input-field" required>
                    <option value="Good">Good</option>
                    <option value="Very Good">Very Good</option>
                    <option value="Excellent">Excellent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Conduct (Tamil)</label>
                  <select value={formData.conductTamil} onChange={(e) => setFormData({...formData, conductTamil: e.target.value})} className="input-field" required>
                    <option value="நல்லது">நல்லது</option>
                    <option value="மிக நல்லது">மிக நல்லது</option>
                    <option value="சிறந்தது">சிறந்தது</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Reason for Leaving (English)</label>
                  <input type="text" value={formData.reasonForLeaving} onChange={(e) => setFormData({...formData, reasonForLeaving: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Reason for Leaving (Tamil)</label>
                  <input type="text" value={formData.reasonForLeavingTamil} onChange={(e) => setFormData({...formData, reasonForLeavingTamil: e.target.value})} className="input-field" required />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Remarks</label>
                  <textarea value={formData.remarks} onChange={(e) => setFormData({...formData, remarks: e.target.value})} className="input-field" rows="3"></textarea>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm">Date: _______________</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm mb-8">Principal's Signature</p>
                    <p className="text-sm">(College Seal)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">
              {currentIndex < students.length - 1 ? 'Save & Next' : 'Generate TC'}
            </button>
          </div>
        </form>

        {showSuccessModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 w-full max-w-md text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-2">TC Generated Successfully!</h2>
              <p className="text-gray-600 mb-6">Transfer Certificate has been created for {formData.studentName}</p>
              <div className="flex gap-4">
                <button onClick={handleContinue} className="btn-primary flex-1">
                  {currentIndex < students.length - 1 ? 'Next Student' : 'View All TCs'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
