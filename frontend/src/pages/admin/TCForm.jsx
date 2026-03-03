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
    studentName: student?.name,
    fatherName: student?.fatherName,
    motherName: student?.motherName,
    dob: student?.dob,
    dateOfAdmission: student?.dateOfAdmission,
    dateOfLeaving: '',
    classStudying: `${student?.course} ${student?.branch}`,
    reasonForLeaving: '',
    conduct: 'Good',
    remarks: '',
    nameTamil: '',
    fatherNameTamil: '',
    motherNameTamil: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/tc', formData);
      setGeneratedTC(data.tc);
      setShowSuccessModal(true);
    } catch (error) {
      toast.error('Failed to generate TC');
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
        fatherName: nextStudent.fatherName,
        motherName: nextStudent.motherName,
        dob: nextStudent.dob,
        dateOfAdmission: nextStudent.dateOfAdmission,
        classStudying: `${nextStudent.course} ${nextStudent.branch}`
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
                <div>
                  <label className="block text-sm font-medium mb-1">Register Number</label>
                  <input type="text" value={formData.registerNo} className="input-field" readOnly />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Name (English)</label>
                  <input type="text" value={formData.studentName} onChange={(e) => setFormData({...formData, studentName: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Name (Tamil)</label>
                  <input type="text" value={formData.nameTamil} onChange={(e) => setFormData({...formData, nameTamil: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Father Name (English)</label>
                  <input type="text" value={formData.fatherName} onChange={(e) => setFormData({...formData, fatherName: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Father Name (Tamil)</label>
                  <input type="text" value={formData.fatherNameTamil} onChange={(e) => setFormData({...formData, fatherNameTamil: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Mother Name (English)</label>
                  <input type="text" value={formData.motherName} onChange={(e) => setFormData({...formData, motherName: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Mother Name (Tamil)</label>
                  <input type="text" value={formData.motherNameTamil} onChange={(e) => setFormData({...formData, motherNameTamil: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date of Birth</label>
                  <input type="date" value={formData.dob?.split('T')[0]} onChange={(e) => setFormData({...formData, dob: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date of Admission</label>
                  <input type="date" value={formData.dateOfAdmission?.split('T')[0]} onChange={(e) => setFormData({...formData, dateOfAdmission: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date of Leaving</label>
                  <input type="date" value={formData.dateOfLeaving} onChange={(e) => setFormData({...formData, dateOfLeaving: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Class Studying</label>
                  <input type="text" value={formData.classStudying} onChange={(e) => setFormData({...formData, classStudying: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Reason for Leaving</label>
                  <input type="text" value={formData.reasonForLeaving} onChange={(e) => setFormData({...formData, reasonForLeaving: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Conduct</label>
                  <select value={formData.conduct} onChange={(e) => setFormData({...formData, conduct: e.target.value})} className="input-field">
                    <option>Good</option>
                    <option>Very Good</option>
                    <option>Excellent</option>
                  </select>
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
