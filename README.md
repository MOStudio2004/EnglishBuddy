# EnglishBuddy

### Learn smarter. Speak confidently.

EnglishBuddy is an AI-powered English learning platform designed to help learners improve their English skills through personalized learning experiences.

The platform aims to provide a structured learning journey based on CEFR levels, helping learners develop their Grammar, Vocabulary, Listening, Reading, Writing, and Speaking skills.

**Status:** Under Development

---

## Overview

EnglishBuddy is being developed as a full-stack web application with a focus on personalized learning, user experience, and scalable architecture.

The goal is to make English learning more accessible and effective by combining interactive learning tools with AI-powered assistance.

## Core Features

- **User Authentication:** Registration and login with secure authentication flows.
- **Email Verification:** Email-based OTP verification during account registration.
- **Google Authentication:** Support for Google sign-in and registration.
- **Password Management:** Account password management functionality.
- **CEFR-Based Learning:** A structured learning experience based on CEFR proficiency levels.
- **Learning Dashboard:** A centralized interface for accessing learning activities and tracking progress.
- **AI-Powered Learning:** Planned AI-assisted learning and personalized feedback experiences.

## Technology Stack

### Frontend

- React.js
- JavaScript (ES6+)
- React Router
- HTML5
- CSS3

### Backend

- Node.js
- Express.js
- REST APIs
- JWT Authentication

### Database

- PostgreSQL

### Tools & Services

- Git & GitHub
- VS Code
- Gmail SMTP for email verification
- Google Authentication

## Project Structure

The application is organized into separate frontend and backend components.

```text
EnglishBuddy/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── ...
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/MOStudio2004/EnglishBuddy.git
cd EnglishBuddy
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

Install backend dependencies:

```bash
cd ../backend
npm install
```

### Environment Variables

Create a `.env` file in the backend directory and configure the required environment variables.

Example:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_USER=your_db_user
DB_PASSWORD=your_database_password
DB_NAME=your_db_name

GOOGLE_CLIENT_ID=your_google_client_id

JWT_SECRET=your_jwt_secret
CSRF_SECRET=your_csrf_secret
OTP_SECRET=your_otp_secret

FRONTEND_URL=http://localhost:5173

EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
```



### Running the Application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm run dev
```

The development servers are configured to run at:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Learning Approach

EnglishBuddy is designed around a structured CEFR learning model.

The planned learning experience includes:

- Grammar and Vocabulary practice.
- Listening and Reading exercises.
- Writing assessment and AI-powered feedback.
- Speaking practice.
- Personalized learning recommendations.

## Development Status

EnglishBuddy is actively under development.

Features and improvements are being introduced incrementally, with a focus on:

- Improving authentication and account security.
- Building interactive learning experiences.
- Developing the adaptive learning engine.
- Improving application architecture and user experience.
## Screenshots

### Login
![Login Page](./screenshots/Login.png)

### Registration
![Registration Page](./screenshots/Register.png)

### Email Verification
![Email Verification](./screenshots/otp.png)

### Dashboard
![Dashboard](./screenshots/Home.png)
![Dashboard2](./screenshots/Home%202.png)

### CEFR Learning
![CEFR Interface](./screenshots/cefr.png)
### Settings
![Settings](./screenshots/settings.png)

### Change Password
![Change password](./screenshots/change%20password.png)
## Author

**Mohamed Mokhtar**

Junior Full-Stack Developer

- GitHub: [https://github.com/MOStudio2004](https://github.com/MOStudio2004)
- Portfolio: [https://mohamed-mokhtar-portfolio-jade.vercel.app/](https://mohamed-mokhtar-portfolio-jade.vercel.app/)
- LinkedIn: [https://www.linkedin.com/in/mohamed-mokhtar-438b92411](https://www.linkedin.com/in/mohamed-mokhtar-438b92411)

---

*Built with curiosity, consistency, and a passion for technology.*
