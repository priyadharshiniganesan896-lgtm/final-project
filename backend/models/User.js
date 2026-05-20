import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const qualificationSchema = new mongoose.Schema({
  degree: { type: String, default: '' },
  discipline: { type: String, default: '' },
  institution: { type: String, default: '' },
  year: { type: String, default: '' }
}, { _id: false });

const teachingExperienceSchema = new mongoose.Schema({
  level: { type: String, enum: ['UG', 'PG'], default: 'UG' },
  years: { type: Number, default: 0 },
  fromTo: { type: String, default: '' }
}, { _id: false });

const positionInCollegeSchema = new mongoose.Schema({
  positionName: { type: String, default: '' },
  duration: { type: String, default: '' }
}, { _id: false });

const positionOutsideSchema = new mongoose.Schema({
  institutionName: { type: String, default: '' },
  positionName: { type: String, default: '' },
  duration: { type: String, default: '' }
}, { _id: false });

const researchGuidanceSchema = new mongoose.Schema({
  recognizedYear: { type: String, default: '' },
  mphilGuided: { type: Number, default: 0 },
  phdGuided: { type: Number, default: 0 },
  phdOngoing: { type: Number, default: 0 }
}, { _id: false });

const orientationProgrammeSchema = new mongoose.Schema({
  programme: { type: String, default: '' },
  theme: { type: String, default: '' },
  organizedBy: { type: String, default: '' },
  year: { type: String, default: '' }
}, { _id: false });

const bookPublicationSchema = new mongoose.Schema({
  bookName: { type: String, default: '' },
  chapter: { type: String, default: '' },
  isbn: { type: String, default: '' },
  publicationDetails: { type: String, default: '' },
  year: { type: String, default: '' }
}, { _id: false });

const seminarConferenceSchema = new mongoose.Schema({
  programme: { type: String, default: '' },
  sponsoredBy: { type: String, default: '' },
  organizedBy: { type: String, default: '' },
  year: { type: String, default: '' },
  attendedPresented: { type: String, default: '' },
  paperTitle: { type: String, default: '' }
}, { _id: false });

const journalArticleSchema = new mongoose.Schema({
  journalName: { type: String, default: '' },
  monthYear: { type: String, default: '' },
  volumeNo: { type: String, default: '' },
  issueNo: { type: String, default: '' },
  publisher: { type: String, default: '' },
  place: { type: String, default: '' }
}, { _id: false });

const projectUndertakenSchema = new mongoose.Schema({
  title: { type: String, default: '' },
  principalInvestigator: { type: String, default: '' },
  sponsoredBy: { type: String, default: '' },
  year: { type: String, default: '' },
  sanctionedAmount: { type: String, default: '' }
}, { _id: false });

const boardOfStudiesSchema = new mongoose.Schema({
  institutionName: { type: String, default: '' },
  period: { type: String, default: '' }
}, { _id: false });

const academicVisitSchema = new mongoose.Schema({
  institutionName: { type: String, default: '' },
  purpose: { type: String, default: '' },
  year: { type: String, default: '' }
}, { _id: false });

const userSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'faculty', 'hod', 'student', 'librarian', 'activity_admin'], required: true },
  designation: String,
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  dob: Date,
  phone: String,
  managedActivity: { type: mongoose.Schema.Types.ObjectId, ref: 'ActivityGroup' },
  address: String,
  residentialAddress: String,
  facultyDepartment: String,
  assignedSubject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null },
  assignedClass: { type: String, default: '' },
  experienceOtherCollege: { type: Number, default: 0 },
  experienceInThisCollege: { type: Number, default: 0 },
  qualifications: { type: [qualificationSchema], default: [] },
  teachingExperiences: { type: [teachingExperienceSchema], default: [] },
  positionsHeldInCollege: { type: [positionInCollegeSchema], default: [] },
  positionsHeldOutside: { type: [positionOutsideSchema], default: [] },
  areaOfSpecialization: { type: [String], default: [] },
  researchGuidance: { type: researchGuidanceSchema, default: () => ({}) },
  orientationProgrammes: { type: [orientationProgrammeSchema], default: [] },
  booksPublications: { type: [bookPublicationSchema], default: [] },
  seminarsConferences: { type: [seminarConferenceSchema], default: [] },
  journalArticles: { type: [journalArticleSchema], default: [] },
  projectsUndertaken: { type: [projectUndertakenSchema], default: [] },
  boardOfStudies: { type: [boardOfStudiesSchema], default: [] },
  academicVisits: { type: [academicVisitSchema], default: [] },
  photo: String,
  isActive: { type: Boolean, default: true },
  displayOnWebsite: { type: Boolean, default: false }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

export default mongoose.model('User', userSchema);
