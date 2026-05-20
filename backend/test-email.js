import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

console.log('Testing Email Configuration...');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '***' + process.env.EMAIL_PASS.slice(-4) : 'MISSING');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function testEmail() {
  try {
    console.log('\nVerifying connection...');
    await transporter.verify();
    console.log('✓ Connection verified!');

    console.log('\nSending test email...');
    const info = await transporter.sendMail({
      from: `"College Management System" <${process.env.EMAIL_USER}>`,
      to: 'uk067247@gmail.com',
      subject: 'Test Email - College Management System',
      html: '<h1>Success!</h1><p>Email configuration is working correctly.</p>',
      text: 'Success! Email configuration is working correctly.'
    });

    console.log('✓ Email sent successfully!');
    console.log('Message ID:', info.messageId);
    process.exit(0);
  } catch (error) {
    console.error('✗ Email test failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

testEmail();
