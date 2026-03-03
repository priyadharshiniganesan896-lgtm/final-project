import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function TCPrint() {
  const { id } = useParams();
  const [tc, setTC] = useState(null);

  console.log('TCPrint Component Loaded, ID:', id);

  useEffect(() => {
    console.log('useEffect running');
    fetchTC();
  }, [id]);

  const fetchTC = async () => {
    try {
      const { data } = await api.get(`/tc/${id}`);
      console.log('TC Data:', data);
      setTC(data);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to fetch TC');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!tc) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <>
      <div className="no-print fixed top-4 right-4 z-50">
        <button onClick={handlePrint} className="btn-primary px-8 py-3">Print TC</button>
      </div>

      {/* PAGE 1 */}
      <div className="page">
        <div className="text-right mb-4">
          <span className="text-lg font-bold border-2 border-black px-3 py-1">TC ID: {tc.tcId}</span>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold">TRANSFER CERTIFICATE</h1>
        </div>

        <table className="w-full border-2 border-black mb-4 text-sm">
          <tbody>
            <tr className="border-b border-black">
              <td className="p-2 border-r border-black font-semibold w-1/3">Serial No.</td>
              <td className="p-2">{tc.serialNo}</td>
            </tr>
            <tr className="border-b border-black">
              <td className="p-2 border-r border-black font-semibold">Roll No.</td>
              <td className="p-2">{tc.rollNo}</td>
            </tr>
            <tr className="border-b border-black">
              <td className="p-2 border-r border-black font-semibold">Register No.</td>
              <td className="p-2">{tc.registerNo}</td>
            </tr>
            <tr>
              <td className="p-2 border-r border-black font-semibold">Date of Issue</td>
              <td className="p-2">{new Date(tc.dateOfIssue).toLocaleDateString()}</td>
            </tr>
          </tbody>
        </table>

        <table className="w-full border-2 border-black text-sm">
          <tbody>
            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">1. Name of the College:</p>
                <p className="ml-4">{tc.collegeName}</p>
                <p className="font-semibold mt-2 mb-1">Name of the District:</p>
                <p className="ml-4">{tc.districtName}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">2. Name of the Student:</p>
                <p className="ml-4 text-lg font-bold uppercase">{tc.studentName}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3 w-1/2 border-r border-black">
                <p className="font-semibold mb-1">3. Father's Name:</p>
                <p className="ml-4">{tc.fatherName}</p>
              </td>
              <td className="p-3">
                <p className="font-semibold mb-1">Mother's Name:</p>
                <p className="ml-4">{tc.motherName}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">4. Nationality / Religion / Caste:</p>
                <p className="ml-4">{tc.nationality} / {tc.religion} / {tc.caste}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3 border-r border-black">
                <p className="font-semibold mb-1">5. Community:</p>
                <p className="ml-4">{tc.community}</p>
              </td>
              <td className="p-3">
                <p className="font-semibold mb-1">6. Sex:</p>
                <p className="ml-4">{tc.sex}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">7. Date of Birth:</p>
                <p className="ml-4">{tc.dateOfBirth}</p>
                <p className="ml-4 italic text-gray-700">{tc.dateOfBirthWords}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">8. Identification Marks:</p>
                <p className="ml-4">(a) {tc.identificationMarks?.mark1}</p>
                <p className="ml-4">(b) {tc.identificationMarks?.mark2}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">9. Date of Admission and Class:</p>
                <p className="ml-4">{tc.dateOfAdmission} - {tc.classAdmitted}</p>
              </td>
            </tr>

            <tr>
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">10. Class at Leaving:</p>
                <p className="ml-4">{tc.classAtLeaving}</p>
                <p className="font-semibold mt-2 mb-1">Course Offered:</p>
                <p className="ml-4">{tc.courseOffered}</p>
                <p className="font-semibold mt-2 mb-1">Language Part-I:</p>
                <p className="ml-4">{tc.languagePartOne}</p>
                <p className="font-semibold mt-2 mb-1">Medium of Instruction:</p>
                <p className="ml-4">{tc.mediumOfInstruction}</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* PAGE 2 */}
      <div className="page">
        <table className="w-full border-2 border-black text-sm">
          <tbody>
            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">11. Fees Paid:</p>
                <p className="ml-4">{tc.feesPaid}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">12. Scholarship:</p>
                <p className="ml-4">{tc.scholarship}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">13. Medical Inspection:</p>
                <p className="ml-4">{tc.medicalInspection}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">14. Date Left College:</p>
                <p className="ml-4">{tc.dateLeftCollege}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">15. Application Date:</p>
                <p className="ml-4">{tc.dateOfApplication}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">16. TC Date:</p>
                <p className="ml-4">{tc.dateOfTC}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">17. Conduct & Character:</p>
                <p className="ml-4">{tc.conduct}</p>
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">18. Reason for Leaving:</p>
                <p className="ml-4">{tc.reasonForLeaving}</p>
              </td>
            </tr>

            <tr>
              <td className="p-3" colSpan="2">
                <p className="font-semibold mb-1">19. Course of Study:</p>
                <p className="ml-4">{tc.courseOfStudy}</p>
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-12 text-right">
          <p className="mb-20">Principal's Signature</p>
          <div>
            <p className="font-bold">{tc.principalName}</p>
            <p>{tc.collegeName}</p>
            <p>{tc.collegeAddress}</p>
          </div>
        </div>

        <div className="mt-12 border-t-2 border-black pt-4 text-xs">
          <p className="font-bold mb-2">NOTE:</p>
          <p className="mb-2">1. Erasures and fraudulent alterations will lead to cancellation.</p>
          <p className="mb-4">2. Principal is responsible for correctness of entries.</p>
          
          <p className="font-bold mb-2">Declaration:</p>
          <p className="mb-6">I declare that particulars 2 to 8 are correct and no change will be demanded.</p>
          
          <div className="flex justify-between mt-8">
            <div>
              <p>Student's Signature: _______________</p>
            </div>
            <div>
              <p>Parent's Signature: _______________</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .page {
          padding: 20px;
          background: white;
        }
        
        @media print {
          * {
            visibility: visible !important;
          }
          
          body {
            margin: 0;
            padding: 0;
          }
          
          .no-print {
            display: none !important;
          }
          
          .page {
            page-break-after: always;
            display: block !important;
            visibility: visible !important;
            padding: 20px;
          }
          
          .page:last-child {
            page-break-after: auto;
          }
          
          table, tr, td, p, h1, span, div {
            display: revert !important;
            visibility: visible !important;
          }
          
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
        }
      `}</style>
    </>
  );
}
