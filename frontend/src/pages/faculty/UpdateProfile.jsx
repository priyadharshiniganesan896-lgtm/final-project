import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { patterns, messages } from '../../utils/validation';
import { Printer } from 'lucide-react';

const createRow = (fields) => ({
  id: Date.now() + Math.floor(Math.random() * 100000),
  ...fields.reduce((acc, key) => ({ ...acc, [key]: '' }), {})
});

const createRowsFromData = (data, fields) => {
  if (!Array.isArray(data) || data.length === 0) return [createRow(fields)];
  return data.map((item, index) => ({
    id: Date.now() + index + Math.floor(Math.random() * 100000),
    ...fields.reduce((acc, key) => ({ ...acc, [key]: item?.[key] ?? '' }), {})
  }));
};

const mapRowsForSubmit = (rows, fields) =>
  rows
    .map((row) =>
      fields.reduce((acc, key) => ({
        ...acc,
        [key]: row[key]
      }), {})
    )
    .filter((row) => Object.values(row).some((value) => String(value || '').trim() !== ''));

export default function UpdateProfile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    department: '',
    experienceOtherCollege: '',
    experienceInThisCollege: '',
    phone: '',
    email: '',
    dob: '',
    residentialAddress: ''
  });

  const [researchGuidance, setResearchGuidance] = useState({
    recognizedYear: '',
    mphilGuided: '',
    phdGuided: '',
    phdOngoing: ''
  });

  const [areaOfSpecialization, setAreaOfSpecialization] = useState(['', '', '', '', '']);

  const [qualificationRows, setQualificationRows] = useState([createRow(['degree', 'discipline', 'institution', 'year'])]);
  const [teachingRows, setTeachingRows] = useState([createRow(['level', 'years', 'fromTo'])]);
  const [positionInCollegeRows, setPositionInCollegeRows] = useState([createRow(['positionName', 'duration'])]);
  const [positionOutsideRows, setPositionOutsideRows] = useState([createRow(['institutionName', 'positionName', 'duration'])]);
  const [orientationRows, setOrientationRows] = useState([createRow(['programme', 'theme', 'organizedBy', 'year'])]);
  const [bookRows, setBookRows] = useState([createRow(['bookName', 'chapter', 'isbn', 'publicationDetails', 'year'])]);
  const [seminarRows, setSeminarRows] = useState([createRow(['programme', 'sponsoredBy', 'organizedBy', 'year', 'attendedPresented', 'paperTitle'])]);
  const [journalRows, setJournalRows] = useState([createRow(['journalName', 'monthYear', 'volumeNo', 'issueNo', 'publisher', 'place'])]);
  const [projectRows, setProjectRows] = useState([createRow(['title', 'principalInvestigator', 'sponsoredBy', 'year', 'sanctionedAmount'])]);
  const [boardRows, setBoardRows] = useState([createRow(['institutionName', 'period'])]);
  const [visitRows, setVisitRows] = useState([createRow(['institutionName', 'purpose', 'year'])]);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const validateField = (name, value) => {
    switch (name) {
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

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/profile');

      setFormData((prev) => ({
        ...prev,
        name: data.name || '',
        designation: data.designation || '',
        department: data.facultyDepartment || data.department?.branch || data.department?.departmentCode || '',
        experienceOtherCollege: data.experienceOtherCollege ?? '',
        experienceInThisCollege: data.experienceInThisCollege ?? '',
        phone: data.phone || '',
        email: data.email || '',
        dob: data.dob ? data.dob.split('T')[0] : '',
        residentialAddress: data.residentialAddress || data.address || ''
      }));

      setQualificationRows(createRowsFromData(data.qualifications, ['degree', 'discipline', 'institution', 'year']));

      const teachingData = createRowsFromData(data.teachingExperiences, ['level', 'years', 'fromTo']).map((row) => ({
        ...row,
        level: row.level || 'UG'
      }));
      setTeachingRows(teachingData);

      setPositionInCollegeRows(createRowsFromData(data.positionsHeldInCollege, ['positionName', 'duration']));
      setPositionOutsideRows(createRowsFromData(data.positionsHeldOutside, ['institutionName', 'positionName', 'duration']));
      setOrientationRows(createRowsFromData(data.orientationProgrammes, ['programme', 'theme', 'organizedBy', 'year']));
      setBookRows(createRowsFromData(data.booksPublications, ['bookName', 'chapter', 'isbn', 'publicationDetails', 'year']));
      setSeminarRows(createRowsFromData(data.seminarsConferences, ['programme', 'sponsoredBy', 'organizedBy', 'year', 'attendedPresented', 'paperTitle']));
      setJournalRows(createRowsFromData(data.journalArticles, ['journalName', 'monthYear', 'volumeNo', 'issueNo', 'publisher', 'place']));
      setProjectRows(createRowsFromData(data.projectsUndertaken, ['title', 'principalInvestigator', 'sponsoredBy', 'year', 'sanctionedAmount']));
      setBoardRows(createRowsFromData(data.boardOfStudies, ['institutionName', 'period']));
      setVisitRows(createRowsFromData(data.academicVisits, ['institutionName', 'purpose', 'year']));

      setAreaOfSpecialization((prev) => {
        const incoming = Array.isArray(data.areaOfSpecialization) ? data.areaOfSpecialization : [];
        const output = [...prev];
        for (let i = 0; i < 5; i += 1) output[i] = incoming[i] || '';
        return output;
      });

      setResearchGuidance({
        recognizedYear: data.researchGuidance?.recognizedYear || '',
        mphilGuided: data.researchGuidance?.mphilGuided ?? '',
        phdGuided: data.researchGuidance?.phdGuided ?? '',
        phdOngoing: data.researchGuidance?.phdOngoing ?? ''
      });
    } catch {
      alert('Failed to load profile');
    }
  };

  const updateRow = (setter, id, field, value) => {
    setter((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const addRow = (setter, fields, extra = {}) => {
    setter((prev) => [...prev, { ...createRow(fields), ...extra }]);
  };

  const removeRow = (setter, id, fields, extra = {}) => {
    setter((prev) => (prev.length === 1 ? [{ ...createRow(fields), ...extra }] : prev.filter((row) => row.id !== id)));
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

    setLoading(true);
    try {
      await api.put('/auth/profile', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        designation: formData.designation,
        dob: formData.dob,
        address: formData.residentialAddress,
        residentialAddress: formData.residentialAddress,
        facultyDepartment: formData.department,
        experienceOtherCollege: formData.experienceOtherCollege || 0,
        experienceInThisCollege: formData.experienceInThisCollege || 0,

        qualifications: mapRowsForSubmit(qualificationRows, ['degree', 'discipline', 'institution', 'year']),
        teachingExperiences: mapRowsForSubmit(teachingRows, ['level', 'years', 'fromTo']).map((row) => ({
          ...row,
          level: row.level || 'UG',
          years: row.years || 0
        })),

        positionsHeldInCollege: mapRowsForSubmit(positionInCollegeRows, ['positionName', 'duration']),
        positionsHeldOutside: mapRowsForSubmit(positionOutsideRows, ['institutionName', 'positionName', 'duration']),
        areaOfSpecialization: areaOfSpecialization.filter((item) => String(item || '').trim() !== '').slice(0, 5),
        researchGuidance: {
          recognizedYear: researchGuidance.recognizedYear,
          mphilGuided: researchGuidance.mphilGuided || 0,
          phdGuided: researchGuidance.phdGuided || 0,
          phdOngoing: researchGuidance.phdOngoing || 0
        },
        orientationProgrammes: mapRowsForSubmit(orientationRows, ['programme', 'theme', 'organizedBy', 'year']),
        booksPublications: mapRowsForSubmit(bookRows, ['bookName', 'chapter', 'isbn', 'publicationDetails', 'year']),
        seminarsConferences: mapRowsForSubmit(seminarRows, ['programme', 'sponsoredBy', 'organizedBy', 'year', 'attendedPresented', 'paperTitle']),
        journalArticles: mapRowsForSubmit(journalRows, ['journalName', 'monthYear', 'volumeNo', 'issueNo', 'publisher', 'place']),
        projectsUndertaken: mapRowsForSubmit(projectRows, ['title', 'principalInvestigator', 'sponsoredBy', 'year', 'sanctionedAmount']),
        boardOfStudies: mapRowsForSubmit(boardRows, ['institutionName', 'period']),
        academicVisits: mapRowsForSubmit(visitRows, ['institutionName', 'purpose', 'year'])
      });

      alert('Profile updated successfully');
      navigate('/faculty/dashboard');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const sectionTitleClass = 'mb-4 border-b-2 border-green-700 pb-2 text-lg font-semibold tracking-wide text-gray-800';
  const fieldClass = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100';

  const renderTableSection = ({
    title,
    rows,
    setRows,
    columns,
    fields,
    defaultValues = {}
  }) => (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className={sectionTitleClass}>{title}</h2>
        <button
          type="button"
          onClick={() => addRow(setRows, fields, defaultValues)}
          className="rounded-md border border-green-700 px-3 py-1 text-sm font-medium text-green-700 hover:bg-green-50"
        >
          + Add Row
        </button>
      </div>

      <div className="overflow-x-auto rounded-md border border-gray-300">
        <table className="min-w-full border-collapse text-sm">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="border border-gray-300 px-3 py-2 text-left">S.No</th>
              {columns.map((column) => (
                <th key={column.key} className="border border-gray-300 px-3 py-2 text-left">
                  {column.label}
                </th>
              ))}
              <th className="border border-gray-300 px-3 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className="bg-white">
                <td className="border border-gray-300 px-3 py-2">{index + 1}</td>
                {columns.map((column) => (
                  <td key={column.key} className="border border-gray-300 px-2 py-2">
                    {column.type === 'select' ? (
                      <select
                        value={row[column.key] || ''}
                        onChange={(event) => updateRow(setRows, row.id, column.key, event.target.value)}
                        className={fieldClass}
                      >
                        {(column.options || []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={column.type || 'text'}
                        min={column.type === 'number' ? '0' : undefined}
                        value={row[column.key] || ''}
                        onChange={(event) => updateRow(setRows, row.id, column.key, event.target.value)}
                        className={fieldClass}
                      />
                    )}
                  </td>
                ))}
                <td className="border border-gray-300 px-2 py-2">
                  <button
                    type="button"
                    onClick={() => removeRow(setRows, row.id, fields, defaultValues)}
                    className="rounded-md border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  const handlePrint = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Faculty Profile - ${formData.name}</title>
        <style>
          @page { size: A4; margin: 12mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; line-height: 1.5; font-size: 11px; }
          
          .header { 
            text-align: center; 
            background: linear-gradient(135deg, #0c4a6e 0%, #0369a1 100%);
            color: white;
            padding: 20px; 
            margin-bottom: 20px;
            border-radius: 8px;
          }
          .header h1 { font-size: 26px; font-weight: 700; margin-bottom: 5px; letter-spacing: 0.5px; }
          .header p { font-size: 13px; opacity: 0.95; }
          
          .section { margin-bottom: 18px; page-break-inside: avoid; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
          .section-title { 
            font-size: 14px; 
            font-weight: 700; 
            color: white;
            background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
            padding: 10px 15px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .section-content { padding: 12px; background: white; }
          
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
          .info-item { display: flex; gap: 6px; padding: 6px 10px; background: #f9fafb; border-radius: 6px; }
          .info-item:nth-child(even) { background: #f3f4f6; }
          .info-label { font-weight: 700; min-width: 130px; color: #374151; }
          .info-value { color: #1f2937; }
          
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th { 
            background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
            color: white;
            padding: 8px 10px; 
            text-align: left; 
            font-weight: 600;
            font-size: 10px;
            text-transform: uppercase;
            border: 1px solid #0369a1;
          }
          td { 
            border: 1px solid #e5e7eb; 
            padding: 7px 10px; 
            font-size: 10px;
            background: white;
          }
          tr:nth-child(even) td { background: #f9fafb; }
          
          .specialization-list { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px; }
          .specialization-item { 
            background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 10px;
            font-weight: 600;
            color: #1e40af;
            border: 1px solid #93c5fd;
          }
          
          .no-data { 
            text-align: center;
            padding: 25px;
            color: #9ca3af;
            font-style: italic;
            background: #f9fafb;
            border-radius: 6px;
          }
          
          .footer { 
            margin-top: 25px; 
            display: flex; 
            justify-content: space-between; 
            padding-top: 20px; 
            border-top: 3px solid #0ea5e9;
            page-break-inside: avoid;
          }
          .signature { text-align: center; width: 200px; }
          .signature-line { 
            border-top: 2px solid #374151; 
            margin-top: 50px; 
            padding-top: 8px; 
            font-size: 12px;
            font-weight: 600;
            color: #1f2937;
          }
          
          .research-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
          .research-item { 
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            padding: 10px;
            border-radius: 6px;
            border: 1px solid #f59e0b;
          }
          .research-label { font-size: 9px; color: #92400e; font-weight: 600; text-transform: uppercase; }
          .research-value { font-size: 16px; font-weight: 700; color: #78350f; margin-top: 2px; }
          
          @media print { 
            body { padding: 0; font-size: 10px; }
            .header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .section-title { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .section { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📚 GURUNANAK COLLEGE</h1>
          <p>Faculty Profile Report - Complete Academic Details</p>
        </div>
        
        <div class="section">
          <div class="section-title">1. Personal Details</div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item"><span class="info-label">👤 Name:</span><span class="info-value">${formData.name || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">💼 Designation:</span><span class="info-value">${formData.designation || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">🏛️ Department:</span><span class="info-value">${formData.department || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">📧 Email:</span><span class="info-value">${formData.email || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">📱 Phone:</span><span class="info-value">${formData.phone || 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">🎂 DOB:</span><span class="info-value">${formData.dob ? new Date(formData.dob).toLocaleDateString('en-IN') : 'N/A'}</span></div>
              <div class="info-item"><span class="info-label">📊 Exp. (Other):</span><span class="info-value">${formData.experienceOtherCollege || 0} yrs</span></div>
              <div class="info-item"><span class="info-label">📈 Exp. (This):</span><span class="info-value">${formData.experienceInThisCollege || 0} yrs</span></div>
              <div class="info-item" style="grid-column: span 2;"><span class="info-label">📍 Address:</span><span class="info-value">${formData.residentialAddress || 'N/A'}</span></div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">2. Qualification</div>
          <div class="section-content">
            ${qualificationRows.filter(r => r.degree).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Degree</th><th>Discipline</th><th>Institution</th><th style="width:60px;">Year</th></tr></thead>
              <tbody>${qualificationRows.filter(r => r.degree).map((q, i) => `<tr><td>${i+1}</td><td>${q.degree || ''}</td><td>${q.discipline || ''}</td><td>${q.institution || ''}</td><td>${q.year || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">3. Teaching Experience</div>
          <div class="section-content">
            ${teachingRows.filter(r => r.level).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Level</th><th>Years</th><th>From - To</th></tr></thead>
              <tbody>${teachingRows.filter(r => r.level).map((t, i) => `<tr><td>${i+1}</td><td>${t.level || ''}</td><td>${t.years || ''}</td><td>${t.fromTo || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">4. Position Held in This College</div>
          <div class="section-content">
            ${positionInCollegeRows.filter(r => r.positionName).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name Of Position</th><th>Duration</th></tr></thead>
              <tbody>${positionInCollegeRows.filter(r => r.positionName).map((p, i) => `<tr><td>${i+1}</td><td>${p.positionName || ''}</td><td>${p.duration || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">5. Position Held Outside</div>
          <div class="section-content">
            ${positionOutsideRows.filter(r => r.institutionName).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name Of Institution</th><th>Name Of Position</th><th>Duration</th></tr></thead>
              <tbody>${positionOutsideRows.filter(r => r.institutionName).map((p, i) => `<tr><td>${i+1}</td><td>${p.institutionName || ''}</td><td>${p.positionName || ''}</td><td>${p.duration || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">6. Area Of Specialization</div>
          <div class="section-content">
            ${areaOfSpecialization.filter(s => s).length > 0 ? `
            <div class="specialization-list">${areaOfSpecialization.filter(s => s).map((s, i) => `<span class="specialization-item">${i+1}. ${s}</span>`).join('')}</div>
            ` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">7. Research Guidance</div>
          <div class="section-content">
            <div class="research-grid">
              <div class="research-item">
                <div class="research-label">Recognized Year</div>
                <div class="research-value">${researchGuidance.recognizedYear || 'N/A'}</div>
              </div>
              <div class="research-item">
                <div class="research-label">M.Phil. Guided</div>
                <div class="research-value">${researchGuidance.mphilGuided || 0}</div>
              </div>
              <div class="research-item">
                <div class="research-label">Ph.D. Guided</div>
                <div class="research-value">${researchGuidance.phdGuided || 0}</div>
              </div>
              <div class="research-item">
                <div class="research-label">Ph.D. Ongoing</div>
                <div class="research-value">${researchGuidance.phdOngoing || 0}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">8. Orientation / Refresher / Training Programmes</div>
          <div class="section-content">
            ${orientationRows.filter(r => r.programme).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Programme</th><th>Theme</th><th>Organized By</th><th style="width:60px;">Year</th></tr></thead>
              <tbody>${orientationRows.filter(r => r.programme).map((p, i) => `<tr><td>${i+1}</td><td>${p.programme || ''}</td><td>${p.theme || ''}</td><td>${p.organizedBy || ''}</td><td>${p.year || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">9. Book Published / Book Edited</div>
          <div class="section-content">
            ${bookRows.filter(r => r.bookName).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name Of Book</th><th>Chapter</th><th>ISBN</th><th>Publication Details</th><th style="width:60px;">Year</th></tr></thead>
              <tbody>${bookRows.filter(r => r.bookName).map((b, i) => `<tr><td>${i+1}</td><td>${b.bookName || ''}</td><td>${b.chapter || ''}</td><td>${b.isbn || ''}</td><td>${b.publicationDetails || ''}</td><td>${b.year || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">10. National / International Seminar, Workshop & Conference</div>
          <div class="section-content">
            ${seminarRows.filter(r => r.programme).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Programmes</th><th>Sponsored By</th><th>Organized By</th><th style="width:60px;">Year</th><th>Type</th><th>Paper Title</th></tr></thead>
              <tbody>${seminarRows.filter(r => r.programme).map((s, i) => `<tr><td>${i+1}</td><td>${s.programme || ''}</td><td>${s.sponsoredBy || ''}</td><td>${s.organizedBy || ''}</td><td>${s.year || ''}</td><td>${s.attendedPresented || ''}</td><td>${s.paperTitle || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">11. Journal / Articles Published</div>
          <div class="section-content">
            ${journalRows.filter(r => r.journalName).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Journal / Article Name</th><th>Month / Year</th><th>Vol.No</th><th>Issue No</th><th>Publisher</th><th>Place</th></tr></thead>
              <tbody>${journalRows.filter(r => r.journalName).map((j, i) => `<tr><td>${i+1}</td><td>${j.journalName || ''}</td><td>${j.monthYear || ''}</td><td>${j.volumeNo || ''}</td><td>${j.issueNo || ''}</td><td>${j.publisher || ''}</td><td>${j.place || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">12. Project Undertaken</div>
          <div class="section-content">
            ${projectRows.filter(r => r.title).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Title Of Project</th><th>Principal Investigator</th><th>Sponsored By</th><th style="width:60px;">Year</th><th>Sanctioned Amount</th></tr></thead>
              <tbody>${projectRows.filter(r => r.title).map((p, i) => `<tr><td>${i+1}</td><td>${p.title || ''}</td><td>${p.principalInvestigator || ''}</td><td>${p.sponsoredBy || ''}</td><td>${p.year || ''}</td><td>₹${p.sanctionedAmount || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">13. Member of The Board Of Studies</div>
          <div class="section-content">
            ${boardRows.filter(r => r.institutionName).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name of Institution</th><th>Period</th></tr></thead>
              <tbody>${boardRows.filter(r => r.institutionName).map((b, i) => `<tr><td>${i+1}</td><td>${b.institutionName || ''}</td><td>${b.period || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">14. Other Colleges / Foreign Countries Visited</div>
          <div class="section-content">
            ${visitRows.filter(r => r.institutionName).length > 0 ? `
            <table>
              <thead><tr><th style="width:40px;">S.No</th><th>Name Of Institution</th><th>Purpose</th><th style="width:60px;">Year</th></tr></thead>
              <tbody>${visitRows.filter(r => r.institutionName).map((c, i) => `<tr><td>${i+1}</td><td>${c.institutionName || ''}</td><td>${c.purpose || ''}</td><td>${c.year || ''}</td></tr>`).join('')}</tbody>
            </table>` : '<div class="no-data">📭 No data entered</div>'}
          </div>
        </div>
        
        <div class="footer">
          <div class="signature"><div class="signature-line">Principal</div></div>
          <div class="signature"><div class="signature-line">Faculty Signature</div></div>
        </div>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 300);
    } else {
      toast.error('Please allow popups to print the profile');
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-6xl bg-gray-50 px-3 py-8 md:px-6">
        <div className="mx-auto rounded-md border-2 border-gray-400 bg-white p-6 shadow-sm md:p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Faculty Profile</h1>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Printer className="w-4 h-4" /> Print Profile
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <section>
              <h2 className={sectionTitleClass}>1. Personal Details</h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} className={fieldClass} required />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Designation</label>
                  <input type="text" name="designation" value={formData.designation} onChange={handleInputChange} className={fieldClass} />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Department</label>
                  <input type="text" name="department" value={formData.department} onChange={handleInputChange} className={fieldClass} />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Phone / Mobile</label>
                  <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} className={fieldClass} />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">E-Mail ID</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} className={fieldClass} required />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Date of Birth</label>
                  <input type="date" name="dob" value={formData.dob} onChange={handleInputChange} className={fieldClass} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Years of Teaching Experience (Other College)</label>
                  <input type="number" min="0" name="experienceOtherCollege" value={formData.experienceOtherCollege} onChange={handleInputChange} className={fieldClass} />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Years of Teaching Experience (In This College)</label>
                  <input type="number" min="0" name="experienceInThisCollege" value={formData.experienceInThisCollege} onChange={handleInputChange} className={fieldClass} />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1 block text-sm font-medium text-gray-700">Residential Address</label>
                <textarea name="residentialAddress" value={formData.residentialAddress} onChange={handleInputChange} rows="3" className={fieldClass} />
              </div>
            </section>

            {renderTableSection({
              title: '2. Qualification',
              rows: qualificationRows,
              setRows: setQualificationRows,
              columns: [
                { key: 'degree', label: 'Degree' },
                { key: 'discipline', label: 'Discipline' },
                { key: 'institution', label: 'Institution' },
                { key: 'year', label: 'Year' }
              ],
              fields: ['degree', 'discipline', 'institution', 'year']
            })}

            {renderTableSection({
              title: '3. Teaching Experience',
              rows: teachingRows,
              setRows: setTeachingRows,
              columns: [
                { key: 'level', label: 'Level (UG / PG)', type: 'select', options: ['UG', 'PG'] },
                { key: 'years', label: 'Number of Years', type: 'number' },
                { key: 'fromTo', label: 'From - To' }
              ],
              fields: ['level', 'years', 'fromTo'],
              defaultValues: { level: 'UG' }
            })}

            {renderTableSection({
              title: '4. Position Held in This College',
              rows: positionInCollegeRows,
              setRows: setPositionInCollegeRows,
              columns: [
                { key: 'positionName', label: 'Name Of Positions' },
                { key: 'duration', label: 'Duration' }
              ],
              fields: ['positionName', 'duration']
            })}

            {renderTableSection({
              title: '5. Position Held Outside',
              rows: positionOutsideRows,
              setRows: setPositionOutsideRows,
              columns: [
                { key: 'institutionName', label: 'Name Of Institution' },
                { key: 'positionName', label: 'Name Of Position' },
                { key: 'duration', label: 'Duration' }
              ],
              fields: ['institutionName', 'positionName', 'duration']
            })}

            <section>
              <h2 className={sectionTitleClass}>6. Area Of Specialization</h2>
              <div className="space-y-3">
                {areaOfSpecialization.map((item, index) => (
                  <div key={`area-${index}`} className="flex items-center gap-3">
                    <span className="w-8 text-sm font-medium text-gray-700">{index + 1}.</span>
                    <input
                      type="text"
                      value={item}
                      onChange={(event) => {
                        const next = [...areaOfSpecialization];
                        next[index] = event.target.value;
                        setAreaOfSpecialization(next);
                      }}
                      className={fieldClass}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className={sectionTitleClass}>7. Research Guidance</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Recognized As A Supervisor To Guide Ph.D In The Year</label>
                  <input
                    type="text"
                    value={researchGuidance.recognizedYear}
                    onChange={(event) => setResearchGuidance((prev) => ({ ...prev, recognizedYear: event.target.value }))}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Number Of M.Phil., Guided</label>
                  <input
                    type="number"
                    min="0"
                    value={researchGuidance.mphilGuided}
                    onChange={(event) => setResearchGuidance((prev) => ({ ...prev, mphilGuided: event.target.value }))}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Number Of Ph.D Guided</label>
                  <input
                    type="number"
                    min="0"
                    value={researchGuidance.phdGuided}
                    onChange={(event) => setResearchGuidance((prev) => ({ ...prev, phdGuided: event.target.value }))}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Number Of Ph.D Ongoing</label>
                  <input
                    type="number"
                    min="0"
                    value={researchGuidance.phdOngoing}
                    onChange={(event) => setResearchGuidance((prev) => ({ ...prev, phdOngoing: event.target.value }))}
                    className={fieldClass}
                  />
                </div>
              </div>
            </section>

            {renderTableSection({
              title: '8. Orientation / Refresher / Training / Programmes Attended',
              rows: orientationRows,
              setRows: setOrientationRows,
              columns: [
                { key: 'programme', label: 'Programme' },
                { key: 'theme', label: 'Theme' },
                { key: 'organizedBy', label: 'Organized By' },
                { key: 'year', label: 'Year' }
              ],
              fields: ['programme', 'theme', 'organizedBy', 'year']
            })}

            {renderTableSection({
              title: '9. Book Published / Book Edited / Contribution To Proceedings',
              rows: bookRows,
              setRows: setBookRows,
              columns: [
                { key: 'bookName', label: 'Name Of Book' },
                { key: 'chapter', label: 'Chapter' },
                { key: 'isbn', label: 'ISBN' },
                { key: 'publicationDetails', label: 'Publication Details' },
                { key: 'year', label: 'Year' }
              ],
              fields: ['bookName', 'chapter', 'isbn', 'publicationDetails', 'year']
            })}

            {renderTableSection({
              title: '10. National / International Seminar, Workshop & Conference',
              rows: seminarRows,
              setRows: setSeminarRows,
              columns: [
                { key: 'programme', label: 'Programmes' },
                { key: 'sponsoredBy', label: 'Sponsored By' },
                { key: 'organizedBy', label: 'Organized By' },
                { key: 'year', label: 'Year' },
                { key: 'attendedPresented', label: 'Attended / Presented', type: 'select', options: ['', 'Attended', 'Presented'] },
                { key: 'paperTitle', label: 'Title Of The Paper' }
              ],
              fields: ['programme', 'sponsoredBy', 'organizedBy', 'year', 'attendedPresented', 'paperTitle']
            })}

            {renderTableSection({
              title: '11. Journal / Articles Published',
              rows: journalRows,
              setRows: setJournalRows,
              columns: [
                { key: 'journalName', label: 'Journal / Article Name' },
                { key: 'monthYear', label: 'Month / Year' },
                { key: 'volumeNo', label: 'Vol.No' },
                { key: 'issueNo', label: 'Issue No' },
                { key: 'publisher', label: 'Publisher' },
                { key: 'place', label: 'Place' }
              ],
              fields: ['journalName', 'monthYear', 'volumeNo', 'issueNo', 'publisher', 'place']
            })}

            {renderTableSection({
              title: '12. Project Undertaken',
              rows: projectRows,
              setRows: setProjectRows,
              columns: [
                { key: 'title', label: 'Title Of Project' },
                { key: 'principalInvestigator', label: 'Principal Investigator' },
                { key: 'sponsoredBy', label: 'Sponsored By' },
                { key: 'year', label: 'Year' },
                { key: 'sanctionedAmount', label: 'Sanctioned Amount' }
              ],
              fields: ['title', 'principalInvestigator', 'sponsoredBy', 'year', 'sanctionedAmount']
            })}

            {renderTableSection({
              title: '13. Member of The Board Of Studies',
              rows: boardRows,
              setRows: setBoardRows,
              columns: [
                { key: 'institutionName', label: 'Name of Institution' },
                { key: 'period', label: 'Period' }
              ],
              fields: ['institutionName', 'period']
            })}

            {renderTableSection({
              title: '14. Other Colleges / Foreign Countries Visited On Academic Assignments / Training / Invited Programme',
              rows: visitRows,
              setRows: setVisitRows,
              columns: [
                { key: 'institutionName', label: 'Name Of Institution' },
                { key: 'purpose', label: 'Purpose' },
                { key: 'year', label: 'Year' }
              ],
              fields: ['institutionName', 'purpose', 'year']
            })}

            <div className="flex flex-col gap-3 pt-2 md:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-green-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-70"
              >
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/faculty/dashboard')}
                className="rounded-md border border-gray-400 px-6 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <style>{`
        @media print {
          button, a, input[type="submit"] { display: none !important; }
          .no-print { display: none !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .border-2 { border: 1px solid #ccc !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
    </Layout>
  );
}
