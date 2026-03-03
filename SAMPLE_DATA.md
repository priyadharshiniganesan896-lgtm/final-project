# 📊 SAMPLE DATA - LOGIN CREDENTIALS

## 🎯 Quick Access

The database has been populated with sample data for testing all features.

---

## 🔐 LOGIN CREDENTIALS

### Admin
- **Email:** admin@gmail.com
- **Password:** admin123
- **Access:** Full system access

### Faculty
1. **Dr. Rajesh Kumar** (Computer Science)
   - Email: rajesh@college.edu
   - Password: 15051985
   - Department: Computer Science

2. **Dr. Priya Sharma** (Physics)
   - Email: priya@college.edu
   - Password: 20061988
   - Department: Physics

3. **Prof. Suresh Babu** (Mathematics)
   - Email: suresh@college.edu
   - Password: 10031982
   - Department: Mathematics

### Students
1. **Arun Kumar** (1st Year CSC)
   - Register No: 24CSC001
   - Password: 15012005
   - Email: arun@student.edu

2. **Divya Lakshmi** (1st Year CSC)
   - Register No: 24CSC002
   - Password: 20032005
   - Email: divya@student.edu

3. **Karthik Raja** (1st Year Physics)
   - Register No: 24PHY001
   - Password: 10052005
   - Email: karthik@student.edu

4. **Vijay Kumar** (2nd Year CSC)
   - Register No: 23CSC001
   - Password: 15082004
   - Email: vijay@student.edu

5. **Priya Darshini** (2nd Year CSC)
   - Register No: 23CSC002
   - Password: 25112004
   - Email: priya@student.edu

### Librarian
- **Mrs. Lakshmi Devi**
  - Email: lakshmi@college.edu
  - Password: 25121990

---

## 📚 SAMPLE DATA SUMMARY

### Departments (5)
- B.Sc Computer Science (CSC)
- B.Sc Physics (PHY)
- B.Sc Mathematics (MAT)
- B.A English (ENG)
- M.Sc Computer Science (CSC)

### Faculty (4)
- 3 Department Faculty
- 1 Librarian

### Students (5)
- 3 First Year Students
- 2 Second Year Students
- Multiple departments

### Subjects (9)
**Computer Science:**
- CS101: Programming in C (Year 1)
- CS102: Data Structures (Year 1)
- CS103: Digital Electronics (Year 1)
- CS201: Database Management (Year 2)
- CS202: Operating Systems (Year 2)

**Physics:**
- PHY101: Mechanics (Year 1)
- PHY102: Thermodynamics (Year 1)

**Mathematics:**
- MAT101: Calculus (Year 1)
- MAT102: Linear Algebra (Year 1)

### Books (10)
1. Introduction to Algorithms - Thomas H. Cormen (10 copies)
2. Database System Concepts - Abraham Silberschatz (8 copies)
3. Operating System Concepts - Abraham Silberschatz (12 copies)
4. Computer Networks - Andrew S. Tanenbaum (15 copies)
5. Artificial Intelligence - Stuart Russell (6 copies)
6. Physics for Scientists - Raymond A. Serway (20 copies)
7. Fundamentals of Physics - David Halliday (18 copies)
8. Advanced Calculus - James Stewart (10 copies)
9. Linear Algebra and Its Applications - David C. Lay (12 copies)
10. English Grammar in Use - Raymond Murphy (25 copies)

---

## 🧪 TESTING SCENARIOS

### Test Admin Features
1. Login as admin
2. View dashboard (should show 5 students, 4 staff, 5 departments)
3. Create a new department
4. Add a new staff member (email will be sent)
5. Add a new student
6. Generate TC for a student
7. View TC issued list

### Test Faculty Features
1. Login as faculty (rajesh@college.edu / 15051985)
2. View department students
3. Add subjects for your department
4. Enter internal marks for students
5. Enter external marks for students
6. Generate exam report

### Test Student Features
1. Login as student (24CSC001 / 15012005)
2. View your subjects
3. View your exam report
4. Print your profile

### Test Librarian Features
1. Login as librarian (lakshmi@college.edu / 25121990)
2. View dashboard statistics
3. Add new books
4. Issue books to staff/students
5. Return books
6. View transaction history

---

## 🔄 RESET DATA

To reset and reload sample data:

```bash
cd backend
npm run seed
```

This will:
- Clear existing data (except admin)
- Create fresh sample data
- Reset all counters

---

## 📝 NOTES

- All passwords are based on Date of Birth (DDMMYYYY format)
- Student login uses Register Number as username
- Faculty/Librarian login uses email as username
- All data is for testing purposes only
- Email notifications will be sent to: sakthikumarp320@gmail.com

---

## 🎯 QUICK TEST FLOW

1. **Login as Admin** → Create Department → Add Staff → Add Student
2. **Login as Faculty** → Add Subjects → Enter Marks → View Reports
3. **Login as Student** → View Subjects → View Marks
4. **Login as Librarian** → Add Books → Issue Books → Return Books

---

**All sample data is ready for immediate testing!** 🚀
