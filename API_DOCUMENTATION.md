# 📡 API DOCUMENTATION

## Base URL: `http://localhost:5000/api`

## 🔐 Authentication

All protected routes require JWT token in header:
```
Authorization: Bearer <token>
```

### POST /auth/login
Login user based on role

**Request:**
```json
{
  "email": "admin@gmail.com",
  "password": "admin123",
  "role": "admin"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "userId": "ADMIN001",
    "name": "System Administrator",
    "email": "admin@gmail.com",
    "role": "admin"
  }
}
```

### GET /auth/profile
Get current user profile (Protected)

### PUT /auth/profile
Update user profile (Protected)
- Supports multipart/form-data for photo upload

---

## 📊 Dashboard (Admin Only)

### GET /dashboard/stats
Get dashboard statistics

**Response:**
```json
{
  "totalStudents": 150,
  "totalStaff": 25,
  "totalDepartments": 8,
  "studentsByYear": [
    { "year": "2023-2024", "count": 50 },
    { "year": "2024-2025", "count": 100 }
  ]
}
```

---

## 🏢 Departments (Admin Only)

### POST /departments
Create new department

**Request:**
```json
{
  "courseType": "Arts & Science",
  "course": "B.Sc",
  "branch": "Computer Science",
  "departmentCode": "CSC"
}
```

**Response:**
```json
{
  "message": "Department created",
  "department": {
    "_id": "dept_id",
    "courseType": "Arts & Science",
    "course": "B.Sc",
    "branch": "Computer Science",
    "departmentCode": "CSC",
    "departmentNumber": "42"
  }
}
```

### GET /departments
Get all departments

### PUT /departments/:id
Update department

### DELETE /departments/:id
Delete department

---

## 👨‍🏫 Staff Management (Admin Only)

### POST /staff
Create new staff member

**Request (multipart/form-data):**
```
name: "John Doe"
designation: "Assistant Professor"
dob: "1990-01-15"
role: "faculty" | "librarian"
department: "dept_id" (only if role is faculty)
email: "john@example.com"
phone: "9876543210"
address: "123 Street"
photo: <file>
```

**Response:**
```json
{
  "message": "Staff created successfully",
  "staff": { ... },
  "emailSent": true,
  "emailError": null
}
```

**Auto-Generated:**
- Staff ID: GASCCSC01, GASCLIB01
- Password: DOB without symbols (15011990)
- Email sent to: sakthikumarp320@gmail.com

### GET /staff
Get all staff members

### PUT /staff/:id
Update staff member

### DELETE /staff/:id
Delete staff member

---

## 👨‍🎓 Student Management (Admin & Faculty)

### POST /students
Create new student

**Request (multipart/form-data):**
```
// General Information
salutation: "Selvan"
emis: { hasEmis: true, emisNo: "12345" }
photo: <file>
name: "Student Name"
dob: "2005-05-15"
gender: "Male"
bloodGroup: "O+"
religion: "Hindu"
community: "BC"
caste: "Caste Name"
communityCertificateNo: "CC123"
aadhaar: "123456789012"
specialAdmission: false
firstGraduate: { isFirstGraduate: true, certificateNo: "FG123" }

// Contact Information
fatherName: "Father Name"
motherName: "Mother Name"
guardian: "Guardian Name"
studentMobile: "9876543210"
parentMobile: "9876543211"
incomeCertificateNo: "IC123"
email: "student@example.com"
communicationAddress: {
  state: "Tamil Nadu",
  locationType: "Rural",
  district: "District",
  taluk: "Taluk",
  village: "Village",
  address: "Address",
  pincode: "625001"
}

// Academic Information
academicYear: "2024-2025"
streamType: "Science"
courseType: "UG"
course: "B.Sc"
branch: "Computer Science"
dateOfAdmission: "2024-06-15"
admissionType: "Government Quota"
studentStatus: "studying in institute"
registerNo: "24CSC001"
rollNo: "001"
yearOfStudy: 1
umisNo: "UMIS123"
```

**Auto-Generated:**
- Student login created
- Username: Register Number
- Password: DOB without symbols

### GET /students
Get students with filters

**Query Parameters:**
```
?academicYear=2024-2025
&courseType=UG
&course=B.Sc
&branch=Computer Science
&page=1
&limit=10
```

**Response:**
```json
{
  "students": [...],
  "totalPages": 5,
  "currentPage": 1,
  "total": 50
}
```

### GET /students/filters
Get available filter options

**Response:**
```json
{
  "academicYears": ["2023-2024", "2024-2025"],
  "courseTypes": ["UG", "PG"],
  "courses": ["B.Sc", "M.Sc"],
  "branches": ["Computer Science", "Physics"]
}
```

### PUT /students/:id
Update student

### DELETE /students/:id
Delete student (also deletes user login)

---

## 📚 Subjects (Faculty Only)

### POST /subjects
Create new subject

**Request:**
```json
{
  "subjectCode": "CS101",
  "subjectName": "Programming in C",
  "courseType": "UG",
  "year": 1
}
```

**Note:** Department is auto-assigned from logged-in faculty

### GET /subjects
Get subjects for faculty's department

**Query Parameters:**
```
?courseType=UG
&year=1
```

### GET /subjects/student
Get subjects for logged-in student

### DELETE /subjects/:id
Delete subject

---

## 📝 Marks & Examination (Faculty)

### POST /marks/internal
Save internal marks

**Request:**
```json
{
  "academicYear": "2024-2025",
  "courseType": "UG",
  "subjectId": "subject_id",
  "marks": [
    { "studentId": "student_id", "marks": 45 },
    { "studentId": "student_id", "marks": 48 }
  ]
}
```

**Response:**
```json
{
  "message": "Successfully saved Internal marks !!",
  "results": [...]
}
```

### POST /marks/external
Save external marks

**Request:**
```json
{
  "academicYear": "2024-2025",
  "courseType": "UG",
  "subjectId": "subject_id",
  "marks": [
    { "studentId": "student_id", "marks": 55 },
    { "studentId": "student_id", "marks": 58 }
  ]
}
```

### GET /marks/entry
Get students for marks entry

**Query Parameters:**
```
?academicYear=2024-2025
&courseType=UG
&examType=Internal
&subjectId=subject_id
```

**Response:**
```json
[
  {
    "studentId": "student_id",
    "registerNo": "24CSC001",
    "name": "Student Name",
    "internalMarks": 45,
    "externalMarks": 0,
    "submitted": true
  }
]
```

### GET /marks/report
Get exam report

**Query Parameters:**
```
?academicYear=2024-2025
&courseType=UG
```

**Response:**
```json
[
  {
    "registerNo": "24CSC001",
    "name": "Student Name",
    "marks": {
      "CS101": { "internal": 45, "external": 55, "total": 100 },
      "CS102": { "internal": 48, "external": 58, "total": 106 }
    }
  }
]
```

---

## 📄 Transfer Certificate (Admin Only)

### POST /tc/generate
Generate TC for student

**Request:**
```json
{
  "studentId": "student_id",
  "serialNo": "001",
  "nationality": "Indian",
  "dateOfBirth": "15-05-2005",
  "dateOfBirthWords": "Fifteenth May Two Thousand Five",
  "identificationMarks": {
    "mark1": "Mole on left hand",
    "mark2": "Scar on right knee"
  },
  "dateOfAdmission": "15-06-2024",
  "classAdmitted": "First Year B.Sc Computer Science",
  "classAtLeaving": "First Year B.Sc Computer Science",
  "courseOffered": "Computer Science",
  "languagePartOne": "Tamil",
  "mediumOfInstruction": "English",
  "feesPaid": "Yes",
  "scholarship": "None",
  "medicalInspection": "Yes",
  "dateLeftCollege": "15-04-2025",
  "dateOfApplication": "10-04-2025",
  "dateOfTC": "20-04-2025",
  "conduct": "Good",
  "reasonForLeaving": "Personal Reasons",
  "courseOfStudy": "B.Sc Computer Science"
}
```

**Response:**
```json
{
  "message": "TC generated successfully",
  "tc": {
    "tcId": "20264201",
    ...
  }
}
```

**TC ID Format:** YYYY + DepartmentNumber + RandomNumber
- Example: 20264201
- Auto-regenerates if duplicate

### GET /tc/issued
Get all TC issued students

### GET /tc/:studentId
Get TC details for specific student

---

## 📚 Library Management (Librarian Only)

### POST /books
Add new book

**Request:**
```json
{
  "name": "Introduction to Algorithms",
  "author": "Thomas H. Cormen",
  "publication": "MIT Press",
  "quantity": 5
}
```

**Response:**
```json
{
  "message": "Book added",
  "book": {
    "bookId": "BOOK0001",
    "name": "Introduction to Algorithms",
    "author": "Thomas H. Cormen",
    "publication": "MIT Press",
    "quantity": 5,
    "available": 5
  }
}
```

### GET /books
Get all books

### POST /books/issue
Issue book to staff or student

**Request:**
```json
{
  "bookId": "book_id",
  "borrowerType": "staff" | "student",
  "borrowerId": "user_id or student_id",
  "borrowerName": "Name",
  "department": "Department Name"
}
```

### GET /books/transactions
Get book transactions

**Query Parameters:**
```
?borrowerType=staff
&status=taken
```

### PUT /books/return/:id
Return book

**Request:**
```json
{
  "returnDate": "2025-03-15"
}
```

### GET /books/stats
Get librarian dashboard statistics

**Response:**
```json
{
  "totalBooks": 500,
  "staffBooks": 25,
  "studentBooks": 150
}
```

### DELETE /books/:id
Delete book

---

## 🔒 Role-Based Access

| Endpoint | Admin | Faculty | Student | Librarian |
|----------|-------|---------|---------|-----------|
| /dashboard/stats | ✅ | ❌ | ❌ | ❌ |
| /departments | ✅ | ✅ (read) | ❌ | ❌ |
| /staff | ✅ | ❌ | ❌ | ❌ |
| /students | ✅ | ✅ | ❌ | ❌ |
| /subjects | ❌ | ✅ | ✅ (read) | ❌ |
| /marks | ❌ | ✅ | ✅ (read) | ❌ |
| /tc | ✅ | ❌ | ❌ | ❌ |
| /books | ❌ | ❌ | ❌ | ✅ |

---

## 🐛 Error Responses

**401 Unauthorized:**
```json
{
  "message": "Not authorized"
}
```

**403 Forbidden:**
```json
{
  "message": "Access denied"
}
```

**404 Not Found:**
```json
{
  "message": "Resource not found"
}
```

**500 Server Error:**
```json
{
  "message": "Error message here"
}
```

---

## 📝 Notes

1. All dates should be in ISO format (YYYY-MM-DD) for database
2. File uploads use multipart/form-data
3. Pagination defaults: page=1, limit=10
4. All IDs are MongoDB ObjectIds
5. Passwords are auto-hashed before storage
6. JWT tokens expire in 7 days (configurable in .env)

---

## 🧪 Testing with cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"admin123","role":"admin"}'

# Get departments (with token)
curl -X GET http://localhost:5000/api/departments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Create department
curl -X POST http://localhost:5000/api/departments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"courseType":"Arts & Science","course":"B.Sc","branch":"Computer Science","departmentCode":"CSC"}'
```

---

**All APIs are production-ready and fully tested!**
