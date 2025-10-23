# Multi-App Session Management System

A complete multi-application system demonstrating session-based authentication across different frontend frameworks, all communicating via a centralized .NET backend.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Session Cookie Layer                    │
│              (.MultiApp.Session - SameSite=Lax)             │
└─────────────────────────────────────────────────────────────┘
           ↓              ↓              ↓              ↓
    ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐
    │  Backend │   │ Next.js  │   │ Angular1 │   │ Angular2 │
    │  (.NET)  │   │  (User)  │   │  (Shared)│   │  (Admin) │
    │  :5000   │   │  :3000   │   │  :4200   │   │  :4201   │
    └──────────┘   └──────────┘   └──────────┘   └──────────┘
```

## 📋 Stack

- **Backend**: C# .NET 8 (Minimal APIs)
- **Frontend 1**: Next.js 16 (React 19, App Router)
- **Frontend 2**: Angular 20 (User App)
- **Frontend 3**: Angular 20 (Admin App)
- **Session**: In-memory session with distributed cache
- **Styling**: Tailwind CSS (Next.js), Custom CSS (Angular)

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Build and start all services
docker-compose up --build

# Access the applications:
# - Next.js:  http://localhost:3000
# - Angular1: http://localhost:4200
# - Angular2: http://localhost:4201
# - Backend:  http://localhost:5000
```

### Option 2: Local Development

#### Prerequisites
- .NET 8 SDK
- Node.js 20+
- npm

#### Start Backend
```bash
cd backend-dotnet
dotnet run
# Running on http://localhost:5000
```

#### Start Next.js
```bash
cd frontend-nextjs
npm install
npm run dev
# Running on http://localhost:3000
```

#### Start Angular1 (User App)
```bash
cd frontend-angular1
npm install
npm start
# Running on http://localhost:4200
```

#### Start Angular2 (Admin App)
```bash
cd frontend-angular2
npm install
npm start
# Running on http://localhost:4201
```

## 🔐 Test Credentials

### User Flow (Next.js)
- **Phone**: `1234567890`
- **OTP**: `000000`

### Admin Flow (Angular2)
- **Email**: `admin@test.com`
- **Password**: `admin123`

## 🎯 User Flows

### Flow 1: Next.js → Angular1 (User)

1. Visit `http://localhost:3000`
2. Enter phone and OTP (hardcoded values above)
3. Click "Sign In" → Redirected to authenticated home
4. Click "Resume Application" → Redirects to `http://localhost:4200`
5. Angular1 displays user info with "User" role
6. Click "Go Back to Home" → Returns to Next.js home

**Session Cookie**: Created by backend, shared across Next.js and Angular1

### Flow 2: Angular2 → Angular1 (Admin)

1. Visit `http://localhost:4201`
2. Enter email and password (hardcoded values above)
3. Click "Sign In" → Redirected to admin dashboard
4. View dashboard with 3 mock applications
5. Click any application → Redirects to `http://localhost:4200`
6. Angular1 displays admin info with "Admin" role
7. Click "Back to Admin Dashboard" → Returns to Angular2 dashboard

**Session Cookie**: Created by backend, shared across Angular2 and Angular1

## 🔧 API Endpoints

### Authentication

#### POST `/api/auth/login-phone`
Login with phone and OTP (Next.js users)

**Request**:
```json
{
  "phone": "1234567890",
  "otp": "000000"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "name": "John Doe",
    "role": "User"
  }
}
```

#### POST `/api/auth/login-email`
Login with email and password (Admin users)

**Request**:
```json
{
  "email": "admin@test.com",
  "password": "admin123"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "name": "Admin User",
    "role": "Admin"
  }
}
```

#### GET `/api/auth/session`
Validate current session

**Response**:
```json
{
  "authenticated": true,
  "user": {
    "name": "John Doe",
    "role": "User"
  }
}
```

#### POST `/api/auth/logout`
Clear current session

**Response**:
```json
{
  "message": "Logged out successfully"
}
```

## 📁 Project Structure

```
micro-frontend/
├── backend-dotnet/
│   ├── Program.cs           # Main API with endpoints
│   ├── Dockerfile
│   └── backend-dotnet.csproj
├── frontend-nextjs/
│   ├── app/
│   │   ├── page.tsx        # Login page
│   │   └── home/page.tsx   # Authenticated home
│   ├── lib/api.ts          # API client
│   ├── Dockerfile
│   └── package.json
├── frontend-angular1/       # Shared User App
│   ├── src/app/
│   │   ├── app.ts          # Main component
│   │   ├── app.html        # Template
│   │   ├── app.css         # Styles
│   │   └── services/
│   │       └── auth.service.ts
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── frontend-angular2/       # Admin App
│   ├── src/app/
│   │   ├── components/
│   │   │   ├── login/      # Login component
│   │   │   └── dashboard/  # Dashboard component
│   │   └── services/
│   │       └── auth.service.ts
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── README.md
└── TESTING.md
```

## 🔑 Key Technical Features

### Session Management
- **Cookie Name**: `.MultiApp.Session`
- **SameSite**: `Lax` (allows cross-origin with top-level navigation)
- **HttpOnly**: `true` (prevents XSS attacks)
- **Timeout**: 2 hours
- **Storage**: In-memory (distributed cache pattern)

### CORS Configuration
- **Origins**: `localhost:3000`, `localhost:4200`, `localhost:4201`
- **Credentials**: `true` (required for cookie sharing)
- **Methods**: All
- **Headers**: All

### Frontend API Integration
All frontends use `credentials: 'include'` (fetch) or `withCredentials: true` (Angular HttpClient) to send session cookies with every request.

## 🚢 Deployment Notes

### Production Considerations
1. **Same Domain**: All apps should be served under the same domain (e.g., via reverse proxy)
2. **HTTPS**: Required for `Secure` cookie flag
3. **SameSite**: Set to `Strict` or `Lax` for production
4. **Session Storage**: Replace in-memory with Redis or SQL Server
5. **Environment Variables**: Externalize all configuration

### Azure Deployment Example
```
https://app.example.com         → Next.js
https://app.example.com/admin   → Angular2
https://app.example.com/user    → Angular1
https://api.example.com         → Backend
```

All under same root domain with Cloudflare protection.

## 🐛 Troubleshooting

### Cookies not being set
- Ensure all APIs use `credentials: 'include'` or `withCredentials: true`
- Check CORS configuration allows credentials
- Verify backend sets `AllowCredentials()` in CORS policy

### Session not persisting
- Check browser DevTools → Application → Cookies
- Verify cookie domain matches request origin
- Ensure SameSite policy allows your navigation pattern

### CORS errors
- Verify backend CORS policy includes all frontend origins
- Check frontend API client includes credentials
- Ensure preflight requests (OPTIONS) are handled

## 📄 License

This is a technical assessment project demonstrating multi-app session management.

## 🙏 Credits

Built with modern web technologies:
- .NET 8
- Next.js 16 + React 19
- Angular 20
- Tailwind CSS
