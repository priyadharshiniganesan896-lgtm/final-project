# 📚 STUDENT MODULE - API & DATA REFERENCE

## 🔗 STUDENT APIs

### Base URL
```
http://localhost:5000/api
```

---

## 1. CREATE STUDENT

**Endpoint:** `POST /students`

**Headers:**
```json
{
  "Authorization": "Bearer <admin_token>",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "salutation": "Selvan",
  "emis": {
    "hasEmis": true,
    "emisNo": "EMIS12345"
  },
  "name": "Arun Kumar",
  "dob": "2005-01-15",
  "gender": "Male",
  "bloodGroup": "O+",
  "religion": "Hindu",
  "community": "BC",
  "caste": "MBC",
  "communityCertificateNo": "CC123456",
  "aadhaar": "123456789012",
  "specialAdmission": false,
  "firstGraduate": {
    "isFirstGraduate": true,
    "certificateNo": "FG123"
  },
  "fatherName": "Kumar",
  "motherName": "Devi",
  "guardian": "",
  "studentMobile": "9876543210",
  "parentMobile": "9876543211",
  "incomeCertificateNo": "IC123",
  "email": "arun@student.edu",
  "communicationAddress": {
    "state": "Tamil Nadu",
    "locationType": "Rural",
    "district": "Chennai",
    "taluk": "Tambaram",
    "village": "Perungalathur",
    "town": "",
    "wardNumber": "",
    "address": "123 Main Street",
    "pincode": "600063"
  },
  "academicYear": "2024-2025",
  "streamType": "Science",
  "courseType": "UG",
  "course": "B.Sc",
  "branch": "Computer Science",
  "dateOfAdmission": "2024-06-15",
  "admissionType": "Government Quota",
  "studentStatus": "studying in institute",
  "registerNo": "24CSC001",
  "rollNo": "001",
  "yearOfStudy": 1,
  "umisNo": "UMIS001"
}
```

**Response:**
```json
{
  "message": "Student created successfully",
  "student": {
    "_id": "65f1234567890abcdef12345",
    "registerNo": "24CSC001",
    "name": "Arun Kumar",
    "email": "arun@student.edu",
    ...
  }
}
```

---

## 2. GET ALL STUDENTS

**Endpoint:** `GET /students`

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
  "students": [
    {
      "_id": "65f1234567890abcdef12345",
      "registerNo": "24CSC001",
      "name": "Arun Kumar",
      "studentMobile": "9876543210",
      "email": "arun@student.edu",
      "courseType": "UG",
      "course": "B.Sc",
      "branch": "Computer Science",
      "academicYear": "2024-2025",
      "yearOfStudy": 1,
      "umisNo": "UMIS001",
      "department": {
        "_id": "65f1234567890abcdef12346",
        "branch": "Computer Science",
        "departmentCode": "CSC"
      }
    }
  ],
  "totalPages": 5,
  "currentPage": 1,
  "total": 50
}
```

---

## 3. GET STUDENT FILTERS

**Endpoint:** `GET /students/filters`

**Response:**
```json
{
  "academicYears": ["2023-2024", "2024-2025"],
  "courseTypes": ["UG", "PG"],
  "courses": ["B.Sc", "M.Sc", "B.A"],
  "branches": ["Computer Science", "Physics", "Mathematics"]
}
```

---

## 4. UPDATE STUDENT

**Endpoint:** `PUT /students/:id`

**Request Body:** (Same as create, with updated fields)

**Response:**
```json
{
  "message": "Student updated",
  "student": { ... }
}
```

---

## 5. DELETE STUDENT

**Endpoint:** `DELETE /students/:id`

**Response:**
```json
{
  "message": "Student deleted"
}
```

---

## 📊 SAMPLE STUDENT DATA

### Student 1 - First Year Computer Science
```json
{
  "registerNo": "24CSC001",
  "rollNo": "001",
  "salutation": "Selvan",
  "name": "Arun Kumar",
  "dob": "2005-01-15",
  "gender": "Male",
  "bloodGroup": "O+",
  "religion": "Hindu",
  "community": "BC",
  "caste": "MBC",
  "aadhaar": "123456789012",
  "fatherName": "Kumar",
  "motherName": "Devi",
  "studentMobile": "9876543220",
  "parentMobile": "9876543221",
  "email": "arun@student.edu",
  "academicYear": "2024-2025",
  "courseType": "UG",
  "course": "B.Sc",
  "branch": "Computer Science",
  "yearOfStudy": 1,
  "umisNo": "UMIS001",
  "studentStatus": "studying in institute"
}
```

### Student 2 - First Year Computer Science (Female)
```json
{
  "registerNo": "24CSC002",
  "rollNo": "002",
  "salutation": "Selvi",
  "name": "Divya Lakshmi",
  "dob": "2005-03-20",
  "gender": "Female",
  "bloodGroup": "A+",
  "religion": "Hindu",
  "community": "BC",
  "caste": "BC",
  "aadhaar": "123456789013",
  "fatherName": "Lakshman",
  "motherName": "Meena",
  "studentMobile": "9876543222",
  "parentMobile": "9876543223",
  "email": "divya@student.edu",
  "academicYear": "2024-2025",
  "courseType": "UG",
  "course": "B.Sc",
  "branch": "Computer Science",
  "yearOfStudy": 1,
  "umisNo": "UMIS002"
}
```

### Student 3 - Second Year Computer Science
```json
{
  "registerNo": "23CSC001",
  "rollNo": "001",
  "salutation": "Selvan",
  "name": "Vijay Kumar",
  "dob": "2004-08-15",
  "gender": "Male",
  "bloodGroup": "AB+",
  "religion": "Hindu",
  "community": "BC",
  "caste": "BC",
  "aadhaar": "123456789015",
  "fatherName": "Kumar",
  "motherName": "Rani",
  "studentMobile": "9876543226",
  "parentMobile": "9876543227",
  "email": "vijay@student.edu",
  "academicYear": "2023-2024",
  "courseType": "UG",
  "course": "B.Sc",
  "branch": "Computer Science",
  "yearOfStudy": 2,
  "umisNo": "UMIS004"
}
```

---

## 🔐 STUDENT LOGIN CREDENTIALS

| Register No | Password | Name | Year |
|-------------|----------|------|------|
| 24CSC001 | 15012005 | Arun Kumar | 1st |
| 24CSC002 | 20032005 | Divya Lakshmi | 1st |
| 24PHY001 | 10052005 | Karthik Raja | 1st |
| 23CSC001 | 15082004 | Vijay Kumar | 2nd |
| 23CSC002 | 25112004 | Priya Darshini | 2nd |

**Password Format:** DDMMYYYY (Date of Birth without symbols)

---

## 🧪 TESTING WITH CURL

### Create Student
```bash
curl -X POST http://localhost:5000/api/students \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Student",
    "dob": "2005-05-15",
    "gender": "Male",
    "aadhaar": "123456789999",
    "fatherName": "Father Name",
    "motherName": "Mother Name",
    "studentMobile": "9999999999",
    "parentMobile": "9999999998",
    "email": "test@student.edu",
    "academicYear": "2024-2025",
    "courseType": "UG",
    "course": "B.Sc",
    "branch": "Computer Science",
    "registerNo": "24CSC999",
    "rollNo": "999",
    "yearOfStudy": 1
  }'
```

### Get Students
```bash
curl -X GET "http://localhost:5000/api/students?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Student
```bash
curl -X PUT http://localhost:5000/api/students/STUDENT_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Name"}'
```

### Delete Student
```bash
curl -X DELETE http://localhost:5000/api/students/STUDENT_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📝 FIELD VALIDATIONS

### Required Fields
- ✅ name
- ✅ dob
- ✅ gender
- ✅ aadhaar (12 digits)
- ✅ fatherName
- ✅ motherName
- ✅ studentMobile
- ✅ parentMobile
- ✅ email
- ✅ academicYear
- ✅ courseType
- ✅ course
- ✅ branch
- ✅ registerNo (unique)

### Optional Fields
- salutation
- emis
- bloodGroup
- religion, community, caste
- guardian
- communicationAddress
- dateOfAdmission
- rollNo
- umisNo
- photo

---

## 🔄 STUDENT LIFECYCLE

1. **Create** → Student added by Admin/Faculty
2. **Login Created** → Auto-generated (RegisterNo/DOB)
3. **Active** → Student studying
4. **Marks Entry** → Faculty enters marks
5. **TC Generation** → Admin generates TC
6. **Completed** → Student status updated

---

## 💡 TIPS

1. **Register Number** must be unique
2. **Password** is auto-generated from DOB (DDMMYYYY)
3. **Department** is auto-assigned based on course/branch
4. **Email** should be unique
5. **Aadhaar** must be exactly 12 digits
6. **Phone numbers** should be 10 digits

---

## 🐛 COMMON ERRORS

### Error: "Student validation failed: aadhaar"
**Solution:** Ensure aadhaar is exactly 12 digits

### Error: "Duplicate key error: registerNo"
**Solution:** Register number already exists, use unique number

### Error: "Cast to ObjectId failed for department"
**Solution:** Department not found, check course/branch combination

---

**For complete API documentation, see: API_DOCUMENTATION.md**
