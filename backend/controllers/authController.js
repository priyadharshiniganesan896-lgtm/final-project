import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';
import bcrypt from 'bcrypt';
import { sendEmail } from '../utils/sendEmail.js';

const parseArrayPayload = (value, fallback = []) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
};

const toNumberOrZero = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const cleanText = (value) => (value === undefined || value === null ? '' : String(value).trim());

export const forgotPassword = async (req, res) => {
  try {
    const { userId, currentPassword, newEmail, newPassword } = req.body;

    if (!userId || !currentPassword) {
      return res.status(400).json({ message: 'User ID and current password are required' });
    }

    const user = await User.findOne({ userId });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    if (newEmail) {
      const existingUser = await User.findOne({ email: newEmail });
      if (existingUser && existingUser._id.toString() !== user._id.toString()) {
        return res.status(400).json({ message: 'Email already in use by another user' });
      }
      user.email = newEmail;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters long' });
      }
      user.password = newPassword;
    }

    await user.save();

    res.json({
      message: 'Credentials updated successfully',
      user: {
        id: user._id,
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const loginId = String(email || '').trim();
    const upperLoginId = loginId.toUpperCase();
    
    let user = await User.findOne({
      $or: [
        { email: loginId },
        { userId: upperLoginId }
      ]
    }).populate('department');
    
    if (!user) {
      const student = await Student.findOne({ registerNo: upperLoginId });
      if (student) {
        user = await User.findOne({ userId: upperLoginId, role: 'student' }).populate('department');
      }
    }

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    if (user.role === 'student') {
      const studentData = await Student.findOne({ registerNo: user.userId }).populate('department');
      return res.json({
        token,
        user: {
          id: user._id,
          userId: user.userId,
          name: user.name,
          email: user.email,
          role: user.role,
          studentData: studentData
        }
      });
    }

    res.json({
      token,
      user: {
        id: user._id,
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        photo: user.photo
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    if (req.user.role === 'student') {
      const student = await Student.findOne({ registerNo: req.user.userId }).populate('department');
      return res.json({ user: req.user, studentData: student });
    }
    const user = await User.findById(req.user._id).populate('department').select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'email',
      'phone',
      'designation',
      'dob',
      'address',
      'residentialAddress',
      'facultyDepartment',
      'experienceOtherCollege',
      'experienceInThisCollege',
      'qualifications',
      'teachingExperiences',
      'positionsHeldInCollege',
      'positionsHeldOutside',
      'areaOfSpecialization',
      'researchGuidance',
      'orientationProgrammes',
      'booksPublications',
      'seminarsConferences',
      'journalArticles',
      'projectsUndertaken',
      'boardOfStudies',
      'academicVisits'
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (updates.experienceOtherCollege !== undefined) {
      updates.experienceOtherCollege = toNumberOrZero(updates.experienceOtherCollege);
    }
    if (updates.experienceInThisCollege !== undefined) {
      updates.experienceInThisCollege = toNumberOrZero(updates.experienceInThisCollege);
    }

    const qualifications = parseArrayPayload(updates.qualifications, [])
      .map((item) => ({
        degree: item?.degree || '',
        discipline: item?.discipline || '',
        institution: item?.institution || '',
        year: item?.year || ''
      }))
      .filter((item) => item.degree || item.discipline || item.institution || item.year);

    const teachingExperiences = parseArrayPayload(updates.teachingExperiences, [])
      .map((item) => ({
        level: item?.level === 'PG' ? 'PG' : 'UG',
        years: toNumberOrZero(item?.years),
        fromTo: item?.fromTo || ''
      }))
      .filter((item) => item.years > 0 || item.fromTo);

    if (updates.qualifications !== undefined) {
      updates.qualifications = qualifications;
    }
    if (updates.teachingExperiences !== undefined) {
      updates.teachingExperiences = teachingExperiences;
    }

    if (updates.positionsHeldInCollege !== undefined) {
      updates.positionsHeldInCollege = parseArrayPayload(updates.positionsHeldInCollege, [])
        .map((item) => ({
          positionName: cleanText(item?.positionName),
          duration: cleanText(item?.duration)
        }))
        .filter((item) => item.positionName || item.duration);
    }

    if (updates.positionsHeldOutside !== undefined) {
      updates.positionsHeldOutside = parseArrayPayload(updates.positionsHeldOutside, [])
        .map((item) => ({
          institutionName: cleanText(item?.institutionName),
          positionName: cleanText(item?.positionName),
          duration: cleanText(item?.duration)
        }))
        .filter((item) => item.institutionName || item.positionName || item.duration);
    }

    if (updates.areaOfSpecialization !== undefined) {
      updates.areaOfSpecialization = parseArrayPayload(updates.areaOfSpecialization, [])
        .map((value) => cleanText(value))
        .filter(Boolean)
        .slice(0, 5);
    }

    if (updates.researchGuidance !== undefined) {
      const parsedGuidance =
        typeof updates.researchGuidance === 'string'
          ? (() => {
              try {
                return JSON.parse(updates.researchGuidance);
              } catch {
                return {};
              }
            })()
          : updates.researchGuidance || {};

      updates.researchGuidance = {
        recognizedYear: cleanText(parsedGuidance?.recognizedYear),
        mphilGuided: toNumberOrZero(parsedGuidance?.mphilGuided),
        phdGuided: toNumberOrZero(parsedGuidance?.phdGuided),
        phdOngoing: toNumberOrZero(parsedGuidance?.phdOngoing)
      };
    }

    if (updates.orientationProgrammes !== undefined) {
      updates.orientationProgrammes = parseArrayPayload(updates.orientationProgrammes, [])
        .map((item) => ({
          programme: cleanText(item?.programme),
          theme: cleanText(item?.theme),
          organizedBy: cleanText(item?.organizedBy),
          year: cleanText(item?.year)
        }))
        .filter((item) => item.programme || item.theme || item.organizedBy || item.year);
    }

    if (updates.booksPublications !== undefined) {
      updates.booksPublications = parseArrayPayload(updates.booksPublications, [])
        .map((item) => ({
          bookName: cleanText(item?.bookName),
          chapter: cleanText(item?.chapter),
          isbn: cleanText(item?.isbn),
          publicationDetails: cleanText(item?.publicationDetails),
          year: cleanText(item?.year)
        }))
        .filter((item) => item.bookName || item.chapter || item.isbn || item.publicationDetails || item.year);
    }

    if (updates.seminarsConferences !== undefined) {
      updates.seminarsConferences = parseArrayPayload(updates.seminarsConferences, [])
        .map((item) => ({
          programme: cleanText(item?.programme),
          sponsoredBy: cleanText(item?.sponsoredBy),
          organizedBy: cleanText(item?.organizedBy),
          year: cleanText(item?.year),
          attendedPresented: cleanText(item?.attendedPresented),
          paperTitle: cleanText(item?.paperTitle)
        }))
        .filter(
          (item) =>
            item.programme ||
            item.sponsoredBy ||
            item.organizedBy ||
            item.year ||
            item.attendedPresented ||
            item.paperTitle
        );
    }

    if (updates.journalArticles !== undefined) {
      updates.journalArticles = parseArrayPayload(updates.journalArticles, [])
        .map((item) => ({
          journalName: cleanText(item?.journalName),
          monthYear: cleanText(item?.monthYear),
          volumeNo: cleanText(item?.volumeNo),
          issueNo: cleanText(item?.issueNo),
          publisher: cleanText(item?.publisher),
          place: cleanText(item?.place)
        }))
        .filter((item) => item.journalName || item.monthYear || item.volumeNo || item.issueNo || item.publisher || item.place);
    }

    if (updates.projectsUndertaken !== undefined) {
      updates.projectsUndertaken = parseArrayPayload(updates.projectsUndertaken, [])
        .map((item) => ({
          title: cleanText(item?.title),
          principalInvestigator: cleanText(item?.principalInvestigator),
          sponsoredBy: cleanText(item?.sponsoredBy),
          year: cleanText(item?.year),
          sanctionedAmount: cleanText(item?.sanctionedAmount)
        }))
        .filter((item) => item.title || item.principalInvestigator || item.sponsoredBy || item.year || item.sanctionedAmount);
    }

    if (updates.boardOfStudies !== undefined) {
      updates.boardOfStudies = parseArrayPayload(updates.boardOfStudies, [])
        .map((item) => ({
          institutionName: cleanText(item?.institutionName),
          period: cleanText(item?.period)
        }))
        .filter((item) => item.institutionName || item.period);
    }

    if (updates.academicVisits !== undefined) {
      updates.academicVisits = parseArrayPayload(updates.academicVisits, [])
        .map((item) => ({
          institutionName: cleanText(item?.institutionName),
          purpose: cleanText(item?.purpose),
          year: cleanText(item?.year)
        }))
        .filter((item) => item.institutionName || item.purpose || item.year);
    }

    if (req.file) {
      updates.photo = req.file.path;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
      .populate('department')
      .select('-password');
    res.json({ message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const recoverCredentials = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No user found with this email' });
    }

    // Generate a new random password of length 8
    const newPassword = Math.random().toString(36).substring(2, 10);
    
    // Set and save the new password. The pre-save hook in the User model will hash it.
    user.password = newPassword;
    await user.save();

    // Send email
    const message = `Hello ${user.name},

You have requested to recover your credentials for the College Management System.

Your Username (User ID) is: ${user.userId}
Your New Temporary Password is: ${newPassword}

Please login using these credentials. It is highly recommended to change your password after logging in.

Regards,
College Management System`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Your Component Login Credentials',
        message: message
      });
      res.status(200).json({ message: 'Credentials sent to your email successfully.' });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      res.status(500).json({ message: 'Error sending email. Please check your email configuration.' });
    }

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
