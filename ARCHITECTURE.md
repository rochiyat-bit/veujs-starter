# Arsitektur Sistem User Role Management

## Overview

Sistem ini adalah aplikasi full-stack untuk manajemen user dan role dengan fitur authentication dan authorization yang komprehensif.

## Diagram Arsitektur

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (Vue.js 3)                      │
│  ┌────────────┐  ┌──────────────┐  ┌──────────────────┐    │
│  │  Vue Router│  │ Pinia Stores │  │   Components     │    │
│  │   Guards   │──│   (State)    │──│  (Views/Pages)   │    │
│  └────────────┘  └──────────────┘  └──────────────────┘    │
│         │                  │                   │             │
│         └──────────────────┴───────────────────┘             │
│                          │                                   │
│                    Axios HTTP Client                         │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
                    HTTP/REST API
                           │
┌──────────────────────────┼───────────────────────────────────┐
│                          │                                   │
│                 ┌────────▼────────┐                          │
│                 │  Express Server │                          │
│                 └────────┬────────┘                          │
│                          │                                   │
│        ┌─────────────────┼──────────────────┐               │
│        │                 │                  │               │
│  ┌─────▼─────┐   ┌──────▼──────┐   ┌──────▼──────┐        │
│  │   Auth    │   │    User     │   │    Role     │        │
│  │ Controller│   │ Controller  │   │ Controller  │        │
│  └─────┬─────┘   └──────┬──────┘   └──────┬──────┘        │
│        │                │                  │               │
│        └────────────────┼──────────────────┘               │
│                         │                                  │
│              ┌──────────▼──────────┐                       │
│              │  Middleware Layer   │                       │
│              │  - JWT Verify       │                       │
│              │  - Permission Check │                       │
│              │  - Role Check       │                       │
│              └──────────┬──────────┘                       │
│                         │                                  │
│              ┌──────────▼──────────┐                       │
│              │   PostgreSQL Pool   │                       │
│              └──────────┬──────────┘                       │
│                         │                                  │
└─────────────────────────┼─────────────────────────────────┘
                          │
                  ┌───────▼────────┐
                  │   PostgreSQL   │
                  │    Database    │
                  │                │
                  │  ┌──────────┐  │
                  │  │  users   │  │
                  │  └────┬─────┘  │
                  │       │        │
                  │  ┌────▼─────┐  │
                  │  │  roles   │  │
                  │  └──────────┘  │
                  └────────────────┘
```

## Layer Breakdown

### 1. Frontend Layer (Vue.js 3)

#### Router Layer
- **File**: `frontend/src/router/index.js`
- **Fungsi**:
  - Mengelola routing aplikasi
  - Navigation guards untuk proteksi route
  - Automatic redirect berdasarkan authentication status
  - Permission checking sebelum akses route

#### State Management (Pinia)
- **Auth Store** (`stores/auth.js`):
  - Menyimpan user data dan token
  - Authentication state
  - Permission helpers
  - Role checking helpers

- **User Store** (`stores/user.js`):
  - CRUD operations untuk users
  - Local state management untuk user list

- **Role Store** (`stores/role.js`):
  - CRUD operations untuk roles
  - Local state management untuk role list

#### View Components
- **Public Views**: Login, Register
- **Protected Views**: Dashboard, Users, Roles, Profile
- **Components**: Navbar

#### API Client
- **File**: `frontend/src/config/api.js`
- **Fungsi**:
  - Axios instance dengan base configuration
  - Request interceptor untuk inject JWT token
  - Response interceptor untuk handle 401 errors
  - Auto logout pada token expiry

### 2. Backend Layer (Node.js/Express)

#### Express Server
- **File**: `backend/server.js`
- **Fungsi**:
  - Entry point aplikasi
  - Middleware setup (CORS, JSON parser)
  - Route mounting
  - Error handling

#### Controllers
Mengimplementasikan business logic:

1. **Auth Controller** (`authController.js`):
   - Register: Create new user dengan default role
   - Login: Verify credentials & generate JWT
   - Profile: Get current user data

2. **User Controller** (`userController.js`):
   - getAllUsers: List semua users dengan role info
   - getUserById: Get detail user
   - createUser: Create user baru (dengan role assignment)
   - updateUser: Update user data & role
   - deleteUser: Soft/hard delete user

3. **Role Controller** (`roleController.js`):
   - getAllRoles: List semua roles
   - getRoleById: Get detail role dengan permissions
   - createRole: Create role baru dengan permissions
   - updateRole: Update role & permissions
   - deleteRole: Delete role (dengan check dependencies)

#### Middleware Layer
- **File**: `backend/middleware/auth.js`

**authenticateToken**:
```javascript
1. Extract JWT dari Authorization header
2. Verify token dengan JWT_SECRET
3. Fetch user data dari database dengan join ke roles
4. Check is_active status
5. Attach user object ke req.user
6. Continue to next middleware
```

**checkPermission(permission)**:
```javascript
1. Get user permissions dari req.user
2. Check jika user punya permission "all" (admin)
3. Check jika user punya specific permission
4. Return 403 jika tidak punya permission
```

**checkRole(...roles)**:
```javascript
1. Get user role dari req.user.role_name
2. Check jika role termasuk dalam allowed roles
3. Return 403 jika tidak punya role yang sesuai
```

#### Routes
Mapping endpoints ke controllers dengan middleware:

```
/api/auth/*    - Public routes (login, register)
/api/users/*   - Protected, memerlukan users.* permissions
/api/roles/*   - Protected, memerlukan roles.* permissions
```

### 3. Database Layer (PostgreSQL)

#### Schema Design

**Table: roles**
```sql
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  permissions JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Table: users**
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  role_id INTEGER REFERENCES roles(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes**:
- `idx_users_email` pada users.email
- `idx_users_username` pada users.username

**Relationships**:
- users.role_id → roles.id (Foreign Key)

## Data Flow

### Authentication Flow

```
1. USER INPUT
   ├─ Email & Password
   └─ Submit Login Form

2. FRONTEND (Login.vue)
   ├─ Call authStore.login()
   └─ POST /api/auth/login

3. BACKEND (authController.login)
   ├─ Validate input
   ├─ Query user dari database dengan role join
   ├─ Verify password dengan bcrypt.compare()
   ├─ Generate JWT token
   └─ Return { token, user }

4. FRONTEND (authStore)
   ├─ Save token ke localStorage
   ├─ Save user data ke state
   └─ Redirect to /dashboard

5. SUBSEQUENT REQUESTS
   ├─ Axios interceptor add "Authorization: Bearer {token}"
   ├─ Backend authenticateToken middleware verify
   └─ Request processed dengan user context
```

### Permission Check Flow

```
1. USER ACCESS ROUTE
   └─ Router.beforeEach() triggered

2. ROUTER GUARD
   ├─ Check if route requires auth
   ├─ Check if token exists
   ├─ Fetch user profile jika belum ada
   └─ Check required permission/role

3. IF AUTHORIZED
   └─ Allow navigation

4. IF NOT AUTHORIZED
   └─ Redirect to /login atau /dashboard
```

### CRUD Operation Flow (Example: Create User)

```
1. FRONTEND (Users.vue)
   ├─ User fills form
   ├─ Submit → userStore.createUser()
   └─ POST /api/users

2. AXIOS INTERCEPTOR
   └─ Add JWT token to header

3. BACKEND MIDDLEWARE CHAIN
   ├─ authenticateToken()
   │  ├─ Verify JWT
   │  └─ Load user + role + permissions
   └─ checkPermission('users.create')
      └─ Verify permission exists

4. CONTROLLER (userController.createUser)
   ├─ Validate input
   ├─ Check duplicates
   ├─ Hash password
   ├─ INSERT to database
   └─ Return created user

5. FRONTEND
   ├─ Receive response
   ├─ Update local state
   └─ Refresh user list
```

## Security Layers

### Layer 1: Frontend Route Guards
- Prevent unauthorized route access
- Redirect to login if not authenticated
- Check permissions before rendering

### Layer 2: API Authentication
- JWT token verification
- Token expiry check
- Auto logout on invalid token

### Layer 3: Permission Middleware
- Fine-grained permission checking
- Role-based access control
- Resource-level authorization

### Layer 4: Database
- Parameterized queries (SQL injection prevention)
- Password hashing (bcrypt)
- Foreign key constraints

## Scalability Considerations

### Horizontal Scaling
- **Backend**: Stateless design, dapat di-scale dengan load balancer
- **Database**: Connection pooling sudah implemented

### Performance Optimization
- **Database Indexes**: Email dan username untuk faster lookup
- **JWT**: Mengurangi database calls untuk authentication
- **Pinia Stores**: Caching data di client-side

### Future Enhancements
1. **Redis**: Untuk token blacklist & session management
2. **Rate Limiting**: Prevent brute force attacks
3. **Audit Log**: Track user actions
4. **Two-Factor Authentication**: Extra security layer
5. **OAuth2**: Social login integration
6. **Microservices**: Split services untuk better scalability

## Error Handling

### Frontend
- Try-catch di semua async operations
- User-friendly error messages
- Axios interceptor untuk global error handling

### Backend
- Express error middleware
- Validation error responses
- Database error handling
- JWT error handling

## Configuration Management

### Environment Variables
- **Backend**: `.env` file untuk sensitive config
- **Frontend**: Vite env vars untuk API endpoints

### Secrets
- JWT_SECRET: Untuk signing tokens
- DB credentials: PostgreSQL connection

## Monitoring & Logging

### Current Implementation
- Console.log untuk development
- Request logging di backend
- Database connection status

### Production Recommendations
- Winston/Morgan untuk structured logging
- APM tools (New Relic, DataDog)
- Error tracking (Sentry)
- Database query monitoring

## Testing Strategy

### Recommended Tests
1. **Unit Tests**: Controllers, middleware
2. **Integration Tests**: API endpoints
3. **E2E Tests**: Full user flows
4. **Security Tests**: Permission checking, SQL injection

### Tools
- Jest untuk backend testing
- Vitest untuk Vue components
- Supertest untuk API testing
- Cypress untuk E2E testing
