# HireFlow AI – AI-Powered Recruitment Management Platform

HireFlow AI is a full-stack recruitment management platform built to simplify hiring workflows. It enables recruiters to manage job openings, candidates, hiring stages, and recruitment analytics with an integrated AI assistant powered by Google Gemini.

## Features

### 1. Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Protected API routes.

### 2. Job Management
- Create, view, update, and delete jobs.
- Manage job descriptions, departments, locations, and requirements.
- Track job statuses: Open, Closed, and On Hold.

### 3. Candidate Management
- Create, view, update, and delete candidates.
- Manage candidate profiles, skills, and experience.
- Track candidates through six hiring stages:
  - Applied
  - Screening
  - Interview
  - Technical
  - Selected
  - Rejected

### 4. CSV Import
- Upload candidate CSV files.
- Normalize and clean candidate data.
- Validate required fields.
- Detect duplicate records.
- Display import success and failure reports.

### 5. Recruitment Dashboard
- Total jobs and candidates overview.
- Open, closed, and on-hold job statistics.
- Candidate pipeline visualization.
- Recent candidate activity.
- Dashboard refresh functionality.

### 6. HireFlow AI Assistant
- AI-powered recruitment chatbot.
- Google Gemini function calling.
- Search jobs and candidates using live database records.
- Answer recruitment-related questions.
- Display source references for retrieved records.

### 7. Safe AI Actions
- AI proposes candidate stage changes.
- Users must explicitly confirm proposed changes.
- Confirmation triggers the protected backend API.
- Server validates candidate ownership and allowed hiring stages.
- AI tools cannot directly modify candidate records.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Bootstrap 5 |
| Routing | React Router |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| File Import | Multer, csv-parser |
| AI Integration | Google Gemini API, @google/genai |

## Project Structure

```text
hireflow/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account or local MongoDB
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/mlmkingmlm/hireflow-ai-recruitment-platform.git

cd hireflow
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd hireflow-frontend
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application:

`http://localhost:5173`

## AI Function Calling Workflow

1. The user submits a recruitment-related question.
2. Gemini determines which recruitment tool is required.
3. The backend executes the selected tool using the authenticated user's permissions.
4. Retrieved database records are sent back to Gemini.
5. Gemini generates a response using the retrieved information.
6. The application displays relevant source references.
7. For candidate stage changes, the AI generates a proposal instead of directly modifying the database.
8. The user confirms the proposal before the protected update API is called.

## Security

- JWT-based authentication.
- Password hashing with bcryptjs.
- Role-based authorization.
- Recruiter-specific data access restrictions.
- Server-side validation.
- Explicit confirmation before AI-proposed changes.
- Environment variables excluded from Git.

## Future Improvements

- Uploaded policy document question answering.
- Advanced AI-powered candidate matching.
- Additional recruitment workflow automation.

## Author

Developed as a Full Stack Developer Intern assignment by Naveen Kumar.

## License

This project is developed for educational and assessment purposes.
