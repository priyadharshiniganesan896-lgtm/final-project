// Regex patterns for validation
export const patterns = {
  name: /^[A-Za-z\s.]+$/,
  email: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  phone: /^[6-9]\d{9}$/,
  aadhaar: /^\d{12}$/,
  pincode: /^\d{6}$/,
  registerNo: /^[A-Z0-9]+$/,
  rollNo: /^[A-Z0-9]+$/,
  emisNo: /^[A-Z0-9]+$/,
  umisNo: /^[A-Z0-9]+$/,
  certificateNo: /^[A-Z0-9\/\-]+$/,
  alphanumeric: /^[A-Za-z0-9\s]+$/,
  number: /^\d+$/,
  year: /^\d{4}$/,
  userId: /^[A-Z0-9]+$/,
  subjectCode: /^[A-Z0-9]+$/
};

// Validation messages
export const messages = {
  name: 'Only letters, spaces and dots allowed',
  email: 'Invalid email format',
  phone: 'Enter valid 10-digit mobile number',
  aadhaar: 'Enter valid 12-digit Aadhaar number',
  pincode: 'Enter valid 6-digit pincode',
  registerNo: 'Only uppercase letters and numbers allowed',
  rollNo: 'Only uppercase letters and numbers allowed',
  emisNo: 'Only uppercase letters and numbers allowed',
  umisNo: 'Only uppercase letters and numbers allowed',
  certificateNo: 'Only letters, numbers, / and - allowed',
  alphanumeric: 'Only letters and numbers allowed',
  number: 'Only numbers allowed',
  year: 'Enter valid 4-digit year',
  userId: 'Only uppercase letters and numbers allowed',
  subjectCode: 'Only uppercase letters and numbers allowed'
};

// Validate function
export const validate = (value, pattern) => {
  if (!value) return true; // Allow empty for optional fields
  return pattern.test(value);
};
