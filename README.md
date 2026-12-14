# FitMentor AI – Your Trainer, Your Nutritionist, Your Gym Buddy

🌐 LIVE DEMO: https://fitmentor-ai-xbmr.onrender.com/

## About the Project

FitMentor AI is a web-based fitness management platform designed to help users manage their fitness journey through workout planning, fitness tracking, and nutrition guidance.

It aims to bring fitness-related services together in one platform with a user-friendly interface.

## Objectives

- Provide an easy-to-use fitness management platform.
- Simplify user registration and login.
- Organize workout schedules.
- Support fitness and nutrition guidance.
- Maintain user information using MongoDB.
- Build a scalable platform for future AI-powered features.

## Features

### 1. User Authentication
- User registration.
- User login.
- Account-based access.

### 2. Fitness Management
- Fitness management interface.
- Workout schedule organization.
- Weekly workout schedule page.

### 3. Nutrition Guidance
- Nutrition-related fitness support.
- Scope for personalized diet planning.

### 4. User Interface
- React-based frontend.
- Component-based design.
- Navigation using React Router.

### 5. Database Management
- MongoDB integration.
- Persistent data storage.
- Backend API communication.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| HTML5 | Web page structure |
| CSS3 | Styling |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| EJS | Server-side rendering |
| React Router | Navigation |
| Git & GitHub | Version control |
| Render | Deployment |

## System Architecture

The application follows a client-server architecture.

1. Frontend – React.js handles the user interface.
2. Backend – Node.js and Express.js handle API requests.
3. Database – MongoDB stores application data.
4. EJS – Supports server-side rendering.
5. Deployment – Render hosts the application.

### Workflow

User → React Frontend → Express.js REST API → MongoDB → Response to Frontend

## Project Structure

```text
fitmentor-ai/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── routes/
│   ├── models/
│   ├── views/
│   ├── server.js
│   └── package.json
│
└── README.md
