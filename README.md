# 🏋️ FitStudio – Gym & Fitness Studio Management System

**FitStudio** is a full-stack web-based Gym & Fitness Studio Management System designed to simplify gym operations and provide a seamless experience for gym owners, receptionists, fitness trainers, and members.

The application features a modern React-based frontend and a Java Spring Boot backend, with MySQL for database management and JWT-based authentication.

## 🚀 Tech Stack

### Frontend
- React 19
- JavaScript (JSX)
- Vite
- React Router DOM v7
- Vanilla CSS
- Lucide React
- Native Fetch API

### Backend
- Java 17
- Spring Boot 3
- Spring Security
- JWT Authentication
- Maven

### Database & Integration
- MySQL
- EmailJS
- REST APIs

## ✨ Key Features

### 👨‍💼 Admin Dashboard
- Business overview and revenue summaries
- Member management
- Staff account management
- Membership plan configuration
- Trainer assignments
- Reports and analytics

### 🧑‍💻 Receptionist Dashboard
- Member registration and management
- Trainer management
- Membership enrollment and renewal
- Payment management
- Printable payment receipts

### 🏋️ Trainer Dashboard
- Assigned member management
- Workout routine creation
- Exercise management
- Training schedule management
- Personal coaching sessions

### 👤 Member Dashboard
- Personal fitness overview
- Membership status and expiry tracking
- Interactive workout routines
- Trainer information
- Payment history and printable receipts

### 🔐 Security & Authentication
- JWT-based authentication
- Role-based dashboard navigation
- Protected frontend routes
- Spring Security integration

## 📂 Project Structure

```text
fitstudio-management-system/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
│
├── backend/
│   ├── src/
│   ├── schema.sql
│   └── README.md
│
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/CodeWithArchanaYadav/fitstudio-management-system.git
```

```bash
cd fitstudio-management-system
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create the MySQL database:

```bash
mysql -u root -p < schema.sql
```

Configure environment variables:

```bash
export DB_PASSWORD=your_mysql_password
export JWT_SECRET=your_random_secret_at_least_32_characters
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

Backend runs at:

`http://localhost:6967`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure environment variables by copying `.env.example` to `.env`.

For local frontend development with mock data:

```env
VITE_API_BASE_URL=http://localhost:6967/api
VITE_USE_MOCK_DATA=true
```

To use the backend instead of mock data, configure:

```env
VITE_API_BASE_URL=http://localhost:6967/api
VITE_USE_MOCK_DATA=false
```

Start the development server:

```bash
npm run dev
```

Open:

`http://localhost:5173`

### 4. Production Build

```bash
npm run build
```

## 🔑 Demo Access

The frontend provides demo access to all four user roles without requiring a running backend.

| Role | Demo Email |
|---|---|
| Admin | `owner@fitstudio.com` |
| Receptionist | `reception@fitstudio.com` |
| Trainer | `trainer.marcus@fitstudio.com` |
| Member | `alex.member@fitstudio.com` |

You can also switch between roles using the dashboard's role switcher in demo mode.

## 🔌 API Authentication

The backend provides JWT-based authentication.

**Login Endpoint:**

```http
POST /api/auth/login
```

Request:

```json
{
  "email": "your_email",
  "password": "your_password"
}
```

Successful response includes:

- JWT token
- Email
- Role
- Name

Use the token for authenticated API requests:

```http
Authorization: Bearer <token>
```

## 📚 Documentation

For detailed technical information and setup instructions:

- [Frontend Documentation](./frontend/README.md)
- [Backend Documentation](./backend/README.md)

## 🎯 Project Objective

The primary goal of FitStudio is to digitize and streamline gym management operations through a centralized platform.

It aims to reduce manual administrative work, improve member management, simplify membership and payment handling, and provide dedicated dashboards for different gym roles.


**Repository:** [FitStudio Management System](https://github.com/CodeWithArchanaYadav/fitstudio-management-system)

---


**Built with ❤️ using React 19, Java 17, Spring Boot 3 & MySQL.**
