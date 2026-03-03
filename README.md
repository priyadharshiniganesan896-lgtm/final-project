# 🏫 College Management System - Enterprise MERN Stack

A production-ready, full-featured College ERP system with role-based access control.

## 🚀 Features

### Admin Module
- Dashboard with analytics & charts
- Department Management
- Staff Management (Auto ID generation, Email notifications)
- Student Management (Complete enrollment system)
- Transfer Certificate (TC) Generation & Printing
- Reports Module

### Faculty Module
- Personal Dashboard & Profile
- Department-specific Student Management
- Subject Management (UG/PG with year-wise)
- Examination Module (Internal/External marks)
- Class-wise Reports

### Student Module
- Personal Dashboard
- View Subjects
- Exam Reports
- Print Functionality

### Librarian Module
- Dashboard Statistics
- Book Management (Auto ID generation)
- Issue/Return Books (Staff & Students)
- Transaction History

## 🛠 Tech Stack

**Frontend:**
- React 18 + Vite
- TailwindCSS
- Framer Motion
- Recharts
- React Router v6
- Axios
- React Hot Toast

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcrypt
- Nodemailer
- Multer

## 📦 Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (v6+)
- Gmail account for email service

### Backend Setup

```bash
cd backend
npm install

# Create uploads directory
mkdir uploads

# Configure .env file
# Update EMAIL_USER and EMAIL_PASS with your Gmail credentials
# For Gmail: Use App Password (not regular password)
# Generate at: https://myaccount.google.com/apppasswords

# Start MongoDB
mongod

# Run backend
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## 🔐 Default Credentials

**Admin:**
- Email: admin@gmail.com
- Password: admin123

**Staff/Student:**
- Created dynamically
- Password: DOB without symbols (e.g., 02022002 for 02-02-2002)

## 📧 Email Configuration

Update `backend/.env`:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

**Gmail App Password Setup:**
1. Enable 2-Factor Authentication
2. Go to Google Account → Security → App Passwords
3. Generate password for "Mail"
4. Use generated password in .env

## 🎯 Key Features Implementation

### Staff ID Generation
Format: `GASC + DepartmentCode + Number`
- Faculty: GASCCSC01, GASCENG01
- Librarian: GASCLIB01, GASCLIB02

### TC ID Generation
Format: `YYYY + DepartmentNumber + RandomNumber`
- Example: 20260101, 20260201
- Auto-regenerates if duplicate

### Password Generation
- DOB without symbols
- Example: 02-02-2002 → 02022002

### Email Notifications
- Sent to: sakthikumarp320@gmail.com
- Contains: Staff ID, Username, Password, Department
- Error handling with toast notifications

## 📱 UI Features

- Modern gradient design
- Responsive layout
- Smooth animations
- Toast notifications
- Print-optimized pages
- Card-based layout
- Sidebar navigation
- Advanced multi-color theme

## 🗂 Project Structure

```
college-management-system/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── uploads/
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/
    │   ├── context/
    │   └── utils/
    └── public/
```

## 🔒 Security Features

- JWT Authentication
- Role-based middleware
- Password hashing (bcrypt)
- Protected routes
- File upload validation
- Input validation
- Unique constraints

## 📊 Database Models

- User (Admin, Faculty, Student, Librarian)
- Department
- Student
- Subject
- Marks
- Book
- BookTransaction
- TC (Transfer Certificate)

## 🖨 Print Functionality

- Profile printing
- TC printing (A4 format)
- Exam reports
- Proper print CSS
- No buttons in print view

## 🎨 Color Theme

- Primary: Blue gradient (#2563eb to #1d4ed8)
- Secondary: Purple gradient (#d946ef to #c026d3)
- Background: Soft gradient (slate-blue-purple)
- Cards: White with shadows

## 📝 Validation

- Aadhaar: 12 digits
- Email format
- Phone number
- File types (jpg, jpeg, png)
- Unique register numbers
- Unique staff IDs
- Duplicate marks prevention

## 🚦 API Endpoints

### Auth
- POST /api/auth/login
- GET /api/auth/profile
- PUT /api/auth/profile

### Admin
- GET /api/dashboard/stats
- CRUD /api/departments
- CRUD /api/staff
- CRUD /api/students

### Faculty
- CRUD /api/subjects
- POST /api/marks/internal
- POST /api/marks/external
- GET /api/marks/report

### Librarian
- CRUD /api/books
- POST /api/books/issue
- PUT /api/books/return/:id
- GET /api/books/transactions

### Reports
- POST /api/tc/generate
- GET /api/tc/issued
- GET /api/tc/:studentId

## 🐛 Troubleshooting

**Email not sending:**
- Check Gmail App Password
- Verify 2FA is enabled
- Check SMTP settings

**MongoDB connection error:**
- Ensure MongoDB is running
- Check MONGO_URI in .env

**Port already in use:**
- Change PORT in backend/.env
- Update proxy in frontend/vite.config.js

## 📄 License

MIT License - Free for educational use

## 👨‍💻 Development

```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm run dev
```

## 🌐 Production Build

```bash
# Frontend
cd frontend
npm run build

# Serve with backend
cd backend
npm start
```

## 📞 Support

For issues or questions, refer to the code comments and documentation.

---

**Built with ❤️ for Educational Institutions**
