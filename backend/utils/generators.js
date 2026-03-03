export const generateStaffId = (departmentCode, count) => {
  const paddedCount = String(count).padStart(2, '0');
  return `GASC${departmentCode}${paddedCount}`;
};

export const generateBookId = (count) => {
  return `BOOK${String(count).padStart(4, '0')}`;
};

export const generateTCId = async (year, departmentNumber) => {
  const randomNum = String(Math.floor(Math.random() * 100)).padStart(2, '0');
  return `${year}${departmentNumber}${randomNum}`;
};

export const formatDOBToPassword = (dob) => {
  const date = new Date(dob);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}${month}${year}`;
};

export const generateDepartmentNumber = () => {
  return String(Math.floor(Math.random() * 90) + 10);
};
