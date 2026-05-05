<<<<<<< HEAD
# EduConnect

A full-stack social academic learning community platform built with the MERN stack.

## Tech Stack

| Layer      | Technology                              |
|------------|----------------------------------------|
| Frontend   | React.js, Vite, Tailwind CSS, Axios    |
| Backend    | Node.js, Express.js                    |
| Database   | MongoDB, Mongoose                      |
| Auth       | JWT, bcryptjs, cookie-parser           |
| Real-time  | Socket.io                              |
| Storage    | Cloudinary, Multer                     |

## Project Structure

```
educonnect/
  client/                  # React frontend
    src/
      components/          # Reusable UI components
      pages/               # Route-level pages
      layouts/             # Page layouts
      context/             # Context API (AuthContext)
      services/            # Axios API service
      utils/               # Helper functions
  server/                  # Express backend
    src/
      config/              # DB and Cloudinary config
      controllers/         # Route controllers
      middleware/          # Auth and error middleware
      models/              # Mongoose models
      routes/              # Express routers
      sockets/             # Socket.io handlers
      utils/               # Server-side helpers
      app.js               # Express app setup
      server.js            # HTTP server entry point
```

## Setup

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)
- Cloudinary account

### 1. Clone and install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
# Edit .env with your values
```

### 3. Run in development

```bash
# Terminal 1 — backend
cd server
npm run dev

# Terminal 2 — frontend
cd client
npm run dev
```

### 4. Verify

- Frontend: http://localhost:5173
- API health: http://localhost:5000/api/health

## API Routes

| Method | Endpoint          | Description         |
|--------|-------------------|---------------------|
| GET    | /api/health       | Health check        |
| POST   | /api/auth/register | Register user      |
| POST   | /api/auth/login   | Login user          |
| POST   | /api/auth/logout  | Logout user         |
| GET    | /api/users/profile | Get own profile   |
| GET    | /api/courses      | List courses        |
=======
# educonnect
Made By Software Engineer students
>>>>>>> c067064499aca7367d0af691614d1f240975f971
