import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, BookOpen, GraduationCap, Briefcase, Library } from 'lucide-react';
import api from '../../services/api';

const DEFAULT_STAFF_IMAGE = '/default-staff.png';

const getImageUrl = (path) => {
  if (!path) return DEFAULT_STAFF_IMAGE;
  return path.startsWith('http') ? path : `http://localhost:5000/${path}`;
};

export default function FacultyProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/website/faculty/${id}`);
        setFaculty(res.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load faculty profile');
      } finally {
        setLoading(false);
      }
    };
    fetchFaculty();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !faculty) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white shadow-lg rounded-xl p-6 max-w-lg w-full text-center">
          <p className="text-gray-700 mb-4">{error || 'Faculty profile not found'}</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const { name, designation, department, photo, email, phone, highestQualification, experience, research } = faculty;
  const hasResearch =
    (research?.booksPublications?.length || 0) > 0 ||
    (research?.journalArticles?.length || 0) > 0 ||
    (research?.seminarsConferences?.length || 0) > 0 ||
    (research?.projectsUndertaken?.length || 0) > 0;

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="relative bg-indigo-900 text-white pb-24">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-indigo-800 to-indigo-700 opacity-90"></div>
        <div className="relative container mx-auto px-4 pt-10">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 backdrop-blur text-white rounded-lg hover:bg-white/25 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="mt-8 flex flex-col lg:flex-row items-center lg:items-end gap-6">
            <div className="w-36 h-36 rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-white">
              <img src={getImageUrl(photo)} alt={name} className="w-full h-full object-cover" />
            </div>
            <div className="text-center lg:text-left">
              <p className="text-sm text-indigo-100 uppercase tracking-wide">Faculty Profile</p>
              <h1 className="text-3xl md:text-4xl font-bold mt-1">{name}</h1>
              <p className="text-lg text-indigo-100 mt-1">{designation}</p>
              {department && <p className="text-sm text-indigo-100/80 mt-1">{department}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-14 pb-16 space-y-6">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
                Qualification
              </h2>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                {highestQualification ? (
                  <div className="space-y-1 text-gray-700">
                    {highestQualification.degree && <p className="font-semibold">{highestQualification.degree}</p>}
                    {highestQualification.discipline && <p>{highestQualification.discipline}</p>}
                    {highestQualification.institution && <p className="text-sm text-gray-500">{highestQualification.institution}</p>}
                    {highestQualification.year && <p className="text-sm text-gray-500">Year: {highestQualification.year}</p>}
                  </div>
                ) : (
                  <p className="text-gray-500">Qualification details not available</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                Experience
              </h2>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-2 text-gray-700">
                <p className="font-semibold text-xl">{experience?.total || 0} years</p>
                <p className="text-sm text-gray-600">In this college: {experience?.inCollege || 0} years</p>
                <p className="text-sm text-gray-600">Other institutions: {experience?.otherCollege || 0} years</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="text-gray-800">{email || 'Not available'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="text-gray-800">{phone || 'Not available'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">Department</p>
                <p className="text-gray-800">{department || 'Not available'}</p>
              </div>
            </div>
          </div>
        </div>

        {hasResearch && (
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 space-y-6">
            <div className="flex items-center gap-2">
              <Library className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-gray-800">Research & Publications</h2>
            </div>

            {research?.booksPublications?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Books / Chapters</h3>
                <ul className="space-y-2 text-gray-700 list-disc list-inside">
                  {research.booksPublications.map((book, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {book.bookName || 'Untitled'} {book.chapter && `- ${book.chapter}`}
                      {book.publicationDetails && <span className="text-gray-500"> ({book.publicationDetails})</span>}
                      {book.year && <span className="text-gray-500">, {book.year}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {research?.journalArticles?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Journal Articles</h3>
                <ul className="space-y-2 text-gray-700 list-disc list-inside">
                  {research.journalArticles.map((article, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {article.journalName || 'Journal'} {article.volumeNo && `Vol ${article.volumeNo}`} {article.issueNo && `Issue ${article.issueNo}`}
                      {article.monthYear && <span className="text-gray-500"> - {article.monthYear}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {research?.seminarsConferences?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Seminars & Conferences</h3>
                <ul className="space-y-2 text-gray-700 list-disc list-inside">
                  {research.seminarsConferences.map((seminar, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {seminar.programme || 'Programme'} {seminar.organizedBy && `- ${seminar.organizedBy}`}
                      {seminar.year && <span className="text-gray-500"> ({seminar.year})</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {research?.projectsUndertaken?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Projects</h3>
                <ul className="space-y-2 text-gray-700 list-disc list-inside">
                  {research.projectsUndertaken.map((project, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {project.title || 'Project'} {project.sponsoredBy && `- ${project.sponsoredBy}`}
                      {project.year && <span className="text-gray-500"> ({project.year})</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
