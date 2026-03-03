import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html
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
        <h2 style="color: #2563eb;">Welcome to College Management System</h2>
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
    to: 'sakthikumarp320@gmail.com',
    subject: 'Staff Account Created - Login Credentials',
    html
  });
};
