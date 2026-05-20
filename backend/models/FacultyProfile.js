import mongoose from 'mongoose';

const qualificationSchema = new mongoose.Schema({
  degree: String,
  discipline: String,
  institution: String,
  year: String
}, { _id: true });

const teachingExperienceSchema = new mongoose.Schema({
  level: String,
  years: Number,
  from: String,
  to: String
}, { _id: true });

const positionInCollegeSchema = new mongoose.Schema({
  positionName: String,
  from: String,
  to: String
}, { _id: true });

const positionOutsideSchema = new mongoose.Schema({
  institutionName: String,
  positionName: String,
  from: String,
  to: String
}, { _id: true });

const specializationSchema = new mongoose.Schema({
  specialization: String
}, { _id: true });

const programmeAttendedSchema = new mongoose.Schema({
  programme: String,
  theme: String,
  organizedBy: String,
  year: String
}, { _id: true });

const bookPublishedSchema = new mongoose.Schema({
  bookName: String,
  chapter: String,
  isbn: String,
  publicationDetails: String,
  year: String
}, { _id: true });

const seminarConferenceSchema = new mongoose.Schema({
  programme: String,
  sponsoredBy: String,
  organizedBy: String,
  year: String,
  attendedOrPresented: String,
  titleOfPaper: String
}, { _id: true });

const journalArticleSchema = new mongoose.Schema({
  journalName: String,
  monthYear: String,
  volumeNo: String,
  issueNo: String,
  publisher: String,
  place: String
}, { _id: true });

const projectSchema = new mongoose.Schema({
  title: String,
  principalInvestigator: String,
  sponsoredBy: String,
  year: String,
  sanctionedAmount: String
}, { _id: true });

const boardOfStudiesSchema = new mongoose.Schema({
  institutionName: String,
  from: String,
  to: String
}, { _id: true });

const countryVisitedSchema = new mongoose.Schema({
  institutionName: String,
  purpose: String,
  year: String
}, { _id: true });

const facultyProfileSchema = new mongoose.Schema({
  faculty: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  personalDetails: {
    name: String,
    designation: String,
    department: String,
    phone: String,
    email: String,
    dateOfBirth: Date,
    experienceOtherCollege: Number,
    experienceThisCollege: Number,
    residentialAddress: String
  },
  qualifications: [qualificationSchema],
  teachingExperiences: [teachingExperienceSchema],
  positionsInCollege: [positionInCollegeSchema],
  positionsOutside: [positionOutsideSchema],
  specializations: [specializationSchema],
  researchGuidance: {
    phdSupervisorYear: String,
    mphilGuided: Number,
    phdGuided: Number,
    phdOngoing: Number
  },
  programmesAttended: [programmeAttendedSchema],
  booksPublished: [bookPublishedSchema],
  seminarsConferences: [seminarConferenceSchema],
  journalArticles: [journalArticleSchema],
  projects: [projectSchema],
  boardOfStudies: [boardOfStudiesSchema],
  countriesVisited: [countryVisitedSchema]
}, { timestamps: true });

facultyProfileSchema.index({ faculty: 1 }, { unique: true });

export default mongoose.model('FacultyProfile', facultyProfileSchema);