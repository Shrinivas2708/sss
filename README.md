# ApiLabs - Complete API Testing & Demonstration Platform

A powerful, full-featured API testing tool built with Next.js, Express.js, and modern web technologies. Test REST APIs, GraphQL, WebSockets, SSE, and Socket.io all in one place.

![ApiLabs](https://img.shields.io/badge/API%20Testing-TypeScript-blue) ![Status](https://img.shields.io/badge/status-active-green) ![License](https://img.shields.io/badge/license-MIT-blue)

## 🌟 Features

### Core Capabilities

- ✅ **REST API Testing** - Full HTTP support with method, headers, params, body, auth
- ✅ **GraphQL Explorer** - Query builder with schema introspection
- ✅ **WebSocket** - Real-time bidirectional communication
- ✅ **Server-Sent Events (SSE)** - Server-to-client streaming
- ✅ **Socket.io** - Chat rooms and real-time messaging with presence
- ✅ **MQTT** - MQTT protocol support

### Advanced Features

- 📝 **Collections** - Organize requests into folders and subcollections
- 🌍 **Environments** - Manage environment variables and settings
- 📊 **History** - Track request/response history with full details
- 🔐 **Authentication** - Built-in auth system with JWT tokens
- 🎨 **Theme Support** - Light/dark mode with system preference detection
- ⚙️ **Configurable Settings** - Customize servers, timeouts, behavior
- 💾 **Auto-save** - Optional automatic request saving
- 🔍 **Request Logging** - Optional console logging for debugging
- ⏱️ **Timing Display** - See request duration and performance metrics
- 🎯 **URL Bar** - Default URLs for quick testing

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│         Frontend (Next.js) - localhost:3000            │
│    REST | GraphQL | WebSocket | SSE | Socket.io        │
└────────────┬────────────────────────────────────────────┘
             │
   ┌─────────┼─────────────────────────────────┐
   │         │                                 │
   v         v                                 v
┌──────┐ ┌────────┐ ┌──────────┐ ┌────────┐ ┌─────────┐
│ REST │ │  SSE   │ │ GraphQL  │ │ WebSock│ │Socket.io│
│:4000 │ │ :5000  │ │  :5001   │ │ :5002  │ │ :5003   │
└──────┘ └────────┘ └──────────┘ └────────┘ └─────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ (or use system Node)
- npm or yarn package manager
- MongoDB (for user data storage)

### Installation

1. **Clone and navigate to project:**

```bash
cd express-backend
```

2. **Install all dependencies:**

```bash
# Main backend
cd backend && npm install && cd ..

# SSE server
cd backend-sse && npm install && cd ..

# GraphQL server
cd backend-graphql && npm install && cd ..

# WebSocket server
cd backend-websockets && npm install && cd ..

# Socket.io server
cd backend-socketio && npm install && cd ..

# Frontend
cd frontend && npm install && cd ..
```

### Environment Setup

Create `.env.local` files:

**backend/.env:**

```env
PORT=4000
MONGODB_URI=mongodb://localhost:27017/apilabs
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

**frontend/.env.local:**

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### Running All Servers

Open separate terminals for each server:

**Terminal 1 - Main Backend (Port 4000):**

```bash
cd backend
npm run dev
# 🚀 ApiLabs backend running on http://localhost:4000
```

**Terminal 2 - SSE Server (Port 5000):**

```bash
cd backend-sse
npm run dev
# 🚀 SSE server running on http://localhost:5000
```

**Terminal 3 - GraphQL Server (Port 5001):**

```bash
cd backend-graphql
npm run dev
# 🚀 GraphQL server running on http://localhost:5001
```

**Terminal 4 - WebSocket Server (Port 5002):**

```bash
cd backend-websockets
npm run dev
# 🚀 WebSocket server running on ws://localhost:5002
```

**Terminal 5 - Socket.io Server (Port 5003):**

```bash
cd backend-socketio
npm run dev
# 💬 Chat demo: http://localhost:5003
```

**Terminal 6 - Frontend (Port 3000):**

```bash
cd frontend
npm run dev
# ▲ Next.js running on http://localhost:3000
```

## 📖 Usage Guide

### 1. Authentication

**Register:**

1. Go to `http://localhost:3000/auth/register`
2. Fill in name, email, and password (min 6 chars)
3. Click "Sign up"
4. Redirected to sign-in page

**Sign In:**

1. Go to `http://localhost:3000/auth/signin`
2. Enter your credentials
3. You're logged in!

### 2. REST API Testing

1. **Enter URL**: Type or use default `http://localhost:4000/api/echo`
2. **Select Method**: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS
3. **Add Parameters**: Query params in the Parameters tab
4. **Add Headers**: Custom headers (Content-Type, Authorization, etc.)
5. **Add Body**: JSON or raw body for POST/PUT/PATCH requests
6. **Click Send**: See response with status, headers, and body

### 3. GraphQL Testing

1. **Go to GraphQL tab**
2. **URL**: Default is `http://localhost:5001/api/graphql`
3. **Write Query**:

```graphql
query {
  users {
    id
    name
    email
    posts {
      title
      content
    }
  }
}
```

4. **Add Variables** (optional):

```json
{
  "userId": 1
}
```

5. **Click Send**: See GraphQL response

### 4. WebSocket Connection

1. **Go to Realtime tab**
2. **Select WebSocket protocol**
3. **URL**: Default is `ws://localhost:5002`
4. **Click Connect**
5. **Type and send messages** - they'll be broadcast to all connected clients

### 5. SSE Streaming

1. **Go to Realtime tab**
2. **Select SSE protocol**
3. **URL**: Default is `http://localhost:5000/api/sse/stream`
4. **Click Connect**
5. **Watch real-time data stream** - messages arrive automatically

### 6. Socket.io Chat

1. **Go to Realtime tab**
2. **Select Socket.io protocol**
3. **URL**: Default is `http://localhost:5003`
4. **Click Connect**
5. **Join a room** (default: "general")
6. **Send messages** - see them broadcast in real-time

## ⚙️ Settings

Access settings at `/settings` (must be logged in)

### Server Configuration

- REST API Base URL
- GraphQL Endpoint
- WebSocket URL
- SSE Endpoint
- Socket.io URL

### Behavior Settings

- **Auto-save Requests** - Automatically save to collections
- **Prettify Response** - Format JSON with indentation
- **Show Request Timing** - Display duration and performance
- **Log Requests** - Output to browser console
- **Request Timeout** - Max wait time in milliseconds

### UI Settings

- **Theme** - Light/Dark/System preference

### Reset

- Reset all settings to defaults with one click

## 📁 Project Structure

```
express-backend/
├── backend/                      # Main Express backend
│   ├── src/
│   │   ├── index.js             # Server entry point
│   │   ├── lib/
│   │   │   └── db.js            # Database connection
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT authentication
│   │   ├── models/
│   │   │   └── index.js         # Database models
│   │   └── routes/
│   │       ├── auth.js          # Authentication endpoints
│   │       ├── collections.js   # Collections CRUD
│   │       ├── environments.js  # Environments CRUD
│   │       ├── history.js       # Request history
│   │       ├── proxy.js         # Proxy requests
│   │       └── echo.js          # Echo test endpoint
│   ├── .env
│   └── package.json
│
├── backend-sse/                  # SSE streaming server
│   ├── src/
│   │   └── index.js
│   └── package.json
│
├── backend-graphql/              # GraphQL server
│   ├── src/
│   │   └── index.js
│   └── package.json
│
├── backend-websockets/           # WebSocket server
│   ├── src/
│   │   └── index.js
│   └── package.json
│
├── backend-socketio/             # Socket.io server
│   ├── src/
│   │   └── index.js
│   └── package.json
│
├── frontend/                      # Next.js frontend
│   ├── app/
│   │   ├── (app)/               # Main app routes
│   │   │   ├── page.tsx         # Home page
│   │   │   ├── graphql/         # GraphQL page
│   │   │   ├── realtime/        # Realtime page
│   │   │   └── settings/        # Settings page
│   │   ├── (auth)/              # Auth routes
│   │   │   └── auth/
│   │   │       ├── signin/
│   │   │       └── register/
│   │   └── layout.tsx
│   ├── components/               # React components
│   │   ├── rest/                # REST API components
│   │   ├── graphql/             # GraphQL components
│   │   ├── realtime/            # Realtime components
│   │   ├── ui/                  # UI components (shadcn)
│   │   ├── navbar.tsx
│   │   └── providers.tsx
│   ├── lib/                      # Utilities
│   │   ├── api-client.ts        # API client
│   │   ├── auth-context.tsx     # Auth provider
│   │   └── utils.ts
│   ├── stores/                   # Zustand stores
│   │   ├── request-store.ts     # REST requests
│   │   ├── graphql-store.ts     # GraphQL queries
│   │   ├── realtime-store.ts    # WebSocket/SSE
│   │   └── settings-store.ts    # Settings
│   ├── models/                   # TypeScript types
│   ├── .env.local
│   └── package.json
│
└── README.md                      # This file
```

## 🔌 API Endpoints

### Main Backend (localhost:4000)

#### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with credentials
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)
- `PUT /api/auth/password` - Change password (protected)

#### Collections

- `GET /api/collections` - Get all collections
- `POST /api/collections` - Create collection
- `PATCH /api/collections/:id` - Rename collection
- `DELETE /api/collections` - Delete collection
- `PUT /api/collections` - Save request to collection
- `DELETE /api/collections/:id/requests/:requestId` - Delete request

#### Environments

- `GET /api/environments` - Get all environments
- `POST /api/environments` - Create environment
- `PUT /api/environments` - Update environment
- `DELETE /api/environments` - Delete environment

#### History

- `GET /api/history` - Get request history
- `POST /api/history` - Add to history
- `DELETE /api/history` - Clear history
- `DELETE /api/history/:id` - Delete single entry

#### Utilities

- `POST /api/proxy` - Proxy HTTP requests
- `GET /api/echo` - Echo request info
- `GET /api/echo/sse` - SSE streaming demo

### SSE Server (localhost:5000)

- `GET /api/sse/stream` - 10 numbered messages (1 per second)
- `GET /api/sse/stocks` - Live stock price updates (every 2 seconds)

### GraphQL Server (localhost:5001)

- `POST /api/graphql` - GraphQL queries and mutations
- `GET /api/graphql` - GraphQL Playground (browser)

**Example Queries:**

```graphql
query {
  users {
    id
    name
    email
  }
  posts {
    id
    title
    content
  }
  user(id: 1) {
    name
    posts {
      title
    }
  }
}

mutation {
  createUser(name: "John", email: "john@example.com") {
    id
    name
  }
  createPost(title: "Test", content: "...", authorId: 1) {
    id
    title
  }
}
```

### WebSocket Server (localhost:5002)

- `ws://localhost:5002` - WebSocket connection
- `POST /api/broadcast` - Broadcast to all clients (HTTP)
- `GET /api/clients` - Get connected client count

### Socket.io Server (localhost:5003)

- `http://localhost:5003` - Chat demo page
- `GET /api/rooms` - Get all active rooms
- `GET /api/room/:name` - Get users in room

**Socket Events:**

- `user:join` - Join a room
- `message:send` - Send chat message
- `typing:start` / `typing:stop` - Typing indicator
- `room:getUsers` - Get users in room

## 🛠️ Technology Stack

### Frontend

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Zustand** - State management
- **Next-themes** - Theme management
- **Lucide Icons** - Icon library

### Backend

- **Express.js** - Web framework
- **MongoDB** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Zod** - Schema validation
- **WebSocket (ws)** - WebSocket support
- **Socket.io** - Real-time communication

### Development

- **Nodemon** - File watcher for auto-reload
- **Tailwind CSS** - Utility-first CSS
- **ESLint** - Code linting
- **TypeScript** - Type checking

## 📝 Available Scripts

### Frontend

```bash
cd frontend
npm run dev       # Start development server
npm run build     # Build for production
npm start         # Start production server
npm run lint      # Run ESLint
```

### Backend

```bash
cd backend
npm run dev       # Start with nodemon
npm start         # Start production
```

Same for other backend servers (backend-sse, backend-graphql, etc.)

## 🧪 Testing

### Manual Testing with curl

**Register:**

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

**Login:**

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**GraphQL Query:**

```bash
curl -X POST http://localhost:5001/api/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"query { users { id name } }"}'
```

**WebSocket Broadcast:**

```bash
curl -X POST http://localhost:5002/api/broadcast \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello all!"}'
```

**SSE Stream:**

```bash
curl http://localhost:5000/api/sse/stream
```

## 🔐 Security

- JWT tokens stored in localStorage
- Token automatically cleared on 401
- Passwords hashed with bcryptjs
- CORS enabled for local development
- Protected endpoints require valid JWT
- Environment variables for sensitive data

## 📦 Deployment

### Production Build

```bash
# Frontend
cd frontend
npm run build
npm start

# Backends (all same pattern)
cd backend
npm run build  # If applicable
npm start
```

### Environment Variables

Create `.env` files for production:

**backend/.env.production:**

```env
PORT=4000
MONGODB_URI=<production_mongodb_url>
JWT_SECRET=<strong_random_secret>
NODE_ENV=production
```

**frontend/.env.production:**

```env
NEXT_PUBLIC_API_URL=<your_backend_url>/api
```

## 🤝 Contributing

### Development Workflow

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Make changes and test locally
3. Commit: `git commit -am 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Create Pull Request

### Code Style

- Use TypeScript for all new code
- Follow ESLint rules
- Use meaningful variable names
- Add comments for complex logic
- Keep components small and focused

## 📚 Documentation

### For Each Backend Server

See `README.md` in each backend folder:

- `backend/README.md`
- `backend-sse/README.md`
- `backend-graphql/README.md`
- `backend-websockets/README.md`
- `backend-socketio/README.md`

### Frontend Components

- REST components: `frontend/components/rest/`
- GraphQL components: `frontend/components/graphql/`
- Realtime components: `frontend/components/realtime/`

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port
lsof -ti:4000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :4000   # Windows
```

### MongoDB Connection Error

- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`
- Verify network connectivity

### CORS Errors

- Ensure backend servers have CORS enabled
- Check `NEXT_PUBLIC_API_URL` in frontend `.env.local`
- Frontend should match backend domain

### 401 Unauthorized

- User credentials may be incorrect
- Token may have expired
- Log out and log back in
- Check browser localStorage for token

### WebSocket Connection Failed

- Ensure WebSocket server is running
- Check URL is using `ws://` not `http://`
- For production: use `wss://` over HTTPS

## 📞 Support

For issues or questions:

1. Check the README in relevant folder
2. Review component documentation
3. Check browser console for errors
4. Verify all servers are running
5. Create an issue with details

## 📄 License

MIT License - feel free to use this project for any purpose

## 🎉 Acknowledgments

- Built with Next.js and Express.js
- UI components from shadcn/ui
- Icons from Lucide Icons
- State management with Zustand

---

**Happy Testing! 🚀**

For detailed information about each component, see the documentation in respective folders or inline comments in the code.
