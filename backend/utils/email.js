import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

// Ensure dotenv is loaded
dotenv.config();

// Debug: Check if credentials are loaded
console.log('Email Config Check:', {
  user: process.env.EMAIL_USER ? 'Loaded' : 'Missing',
  pass: process.env.EMAIL_PASS ? 'Loaded' : 'Missing'
});

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Email transporter verification failed:', error.message);
  } else {
    console.log('Email server is ready to send messages');
  }
});

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const info = await transporter.sendMail({
      from: `"College Management System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error: error.message };
  }
};

export const sendStaffCredentials = async (staffData) => {
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background: #f4f4f4;">
      <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
        <h2 style="color: #2563eb;">Welcome to  GOVT ARTS & SCIENCE  COLLEGE VEERAPANI </h2>
        <p>Dear ${staffData.name},</p>
        <p>Your staff account has been created successfully. Here are your login credentials:</p>
        <div style="background: #f8fafc; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Staff ID:</strong> ${staffData.userId}</p>
          <p><strong>Email:</strong> ${staffData.email}</p>
          <p><strong>Password:</strong> ${staffData.password}</p>
          <p><strong>Role:</strong> ${staffData.role}</p>
          ${staffData.department ? `<p><strong>Department:</strong> ${staffData.department}</p>` : ''}
        </div>
        <p style="color: #dc2626; font-size: 14px;">Please change your password after first login.</p>
        <p>Best regards,<br/>College Administration</p>
      </div>
    </div>
  `;

  return await sendEmail({
    to: staffData.email,
    subject: 'Staff Account Created - Login Credentials',
    html
  });
};

export const sendStudentCredentials = async (studentData) => {
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background: #f4f4f4;">
      <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
        <h2 style="color: #2563eb;">Account Created</h2>
        <p>Dear ${studentData.name},</p>
        <p>Your account has been created successfully.</p>
        <div style="background: #f8fafc; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Login Email:</strong> ${studentData.email}</p>
          <p><strong>Register Number:</strong> ${studentData.registerNo}</p>
          <p><strong>Password:</strong> ${studentData.password}</p>
        </div>
        <p>Please login using your credentials.
        <p style="color: #dc2626; font-size: 14px
        <p>Best regards,<br/>College Administration</p>
      </div>
    </div>
  `;

  const text = `
Dear ${studentData.name},

Your account has been created.

Login Email: ${studentData.email}
Register Number: ${studentData.registerNo}
Password: ${studentData.password}

Please login using your credentials.

Best regards,
College Administration
  `;

  return await sendEmail({
    to: studentData.email,
    subject: 'Account Created',
    html,
    text
  });
};

export const sendActivityAdminCredentials = async (adminData) => {
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background: #f4f4f4;">
      <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
        <h2 style="color: #2563eb;">Activity Admin Account Created</h2>
        <p>Dear ${adminData.name},</p>
        <p>You have been assigned as an Admin for <strong>${adminData.activityName}</strong>.</p>
        <div style="background: #f8fafc; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Login Email:</strong> ${adminData.email}</p>
          <p><strong>Password:</strong> ${adminData.password}</p>
        </div>
        <p>Please login using your credentials to access the Activity Dashboard.</p>
        <p style="color: #dc2626; font-size: 14px;">Please change your password after first login.</p>
        <p>Best regards,<br/>College Administration</p>
      </div>
    </div>
  `;

  return await sendEmail({
    to: adminData.email,
    subject: `Admin Access for ${adminData.activityName}`,
    html
  });
};
