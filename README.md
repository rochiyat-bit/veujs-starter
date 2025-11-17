# Vue.js User Role Management System

Sistem manajemen user dan role berbasis Vue.js 3 dengan backend Node.js/Express dan PostgreSQL.

## Fitur Utama

- **Authentication**: Login dan Register dengan JWT
- **Role-Based Access Control (RBAC)**: Sistem permission berbasis role
- **User Management**: CRUD user dengan role assignment
- **Role Management**: CRUD role dengan custom permissions
- **Protected Routes**: Route guards berdasarkan role dan permission
- **Responsive UI**: Interface yang clean dan responsive

## Arsitektur Sistem

### Backend
```
backend/
├── config/
│   └── database.js          # Konfigurasi PostgreSQL
├── controllers/
│   ├── authController.js    # Login, Register, Profile
│   ├── userController.js    # CRUD Users
│   └── roleController.js    # CRUD Roles
├── middleware/
│   └── auth.js             # JWT verification & permission checks
├── migrations/
│   └── migrate.js          # Database schema setup
├── routes/
│   ├── auth.js             # Auth endpoints
│   ├── users.js            # User endpoints
│   └── roles.js            # Role endpoints
├── .env.example
├── package.json
└── server.js               # Entry point
```

### Frontend
```
frontend/
├── src/
│   ├── assets/
│   │   └── style.css       # Global styles
│   ├── components/
│   │   └── Navbar.vue      # Navigation component
│   ├── config/
│   │   └── api.js          # Axios instance & interceptors
│   ├── router/
│   │   └── index.js        # Vue Router with guards
│   ├── stores/
│   │   ├── auth.js         # Pinia store for authentication
│   │   ├── user.js         # Pinia store for users
│   │   └── role.js         # Pinia store for roles
│   ├── views/
│   │   ├── Login.vue
│   │   ├── Register.vue
│   │   ├── Dashboard.vue
│   │   ├── Profile.vue
│   │   ├── Users.vue       # User management
│   │   ├── Roles.vue       # Role management
│   │   └── NotFound.vue
│   ├── App.vue
│   └── main.js
├── index.html
├── package.json
└── vite.config.js
```

## Database Schema

### Table: roles
```sql
- id (SERIAL PRIMARY KEY)
- name (VARCHAR UNIQUE)
- description (TEXT)
- permissions (JSONB)         # Array of permission strings
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Table: users
```sql
- id (SERIAL PRIMARY KEY)
- username (VARCHAR UNIQUE)
- email (VARCHAR UNIQUE)
- password (VARCHAR)          # Hashed with bcrypt
- full_name (VARCHAR)
- role_id (INTEGER FK -> roles.id)
- is_active (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

## Permission System

Sistem ini menggunakan permission-based access control:

### Default Roles & Permissions

1. **admin**
   - Permission: `["all"]`
   - Akses penuh ke semua fitur

2. **manager**
   - Permissions: `["users.read", "users.create", "users.update", "roles.read"]`
   - Dapat mengelola users dan melihat roles

3. **user**
   - Permissions: `["profile.read", "profile.update"]`
   - Hanya dapat mengakses profile sendiri

### Permission List
```
- all                  # Full access (admin only)
- users.read          # View users
- users.create        # Create users
- users.update        # Update users
- users.delete        # Delete users (admin only)
- roles.read          # View roles
- roles.create        # Create roles (admin only)
- roles.update        # Update roles (admin only)
- roles.delete        # Delete roles (admin only)
- profile.read        # View own profile
- profile.update      # Update own profile
```

## Setup & Installation

### Prerequisites
- Node.js 16+
- PostgreSQL 12+ (atau Docker)

### 1. Clone Repository
```bash
git clone <repository-url>
cd veujs-starter
```

### 2. Setup Database dengan Docker
```bash
docker-compose up -d
```

Database akan berjalan di `localhost:5432` dengan kredensial:
- Database: `vuejs_user_roles`
- Username: `postgres`
- Password: `postgres`

### 3. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env jika perlu
# Default sudah sesuai dengan Docker setup

# Run migrations
npm run migrate

# Start development server
npm run dev
```

Backend akan berjalan di `http://localhost:3000`

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`

## API Endpoints

### Authentication
```
POST   /api/auth/register     # Register user baru
POST   /api/auth/login        # Login
GET    /api/auth/profile      # Get current user profile (protected)
```

### Users (Protected)
```
GET    /api/users             # Get all users (requires: users.read)
GET    /api/users/:id         # Get user by ID (requires: users.read)
POST   /api/users             # Create user (requires: users.create)
PUT    /api/users/:id         # Update user (requires: users.update)
DELETE /api/users/:id         # Delete user (requires: all)
```

### Roles (Protected)
```
GET    /api/roles             # Get all roles (requires: roles.read)
GET    /api/roles/:id         # Get role by ID (requires: roles.read)
POST   /api/roles             # Create role (requires: all)
PUT    /api/roles/:id         # Update role (requires: all)
DELETE /api/roles/:id         # Delete role (requires: all)
```

## Cara Penggunaan

### 1. Register & Login

1. Buka `http://localhost:5173`
2. Klik "Daftar di sini" untuk register
3. Isi form registrasi (default role: user)
4. Login dengan kredensial yang dibuat

### 2. Test dengan Default Admin

Anda bisa membuat admin user secara manual melalui database atau API:

```bash
# Register via API
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "admin123",
    "full_name": "Administrator"
  }'

# Update role ke admin via SQL
# Login ke PostgreSQL dan jalankan:
UPDATE users SET role_id = (SELECT id FROM roles WHERE name = 'admin')
WHERE email = 'admin@example.com';
```

### 3. Manajemen Users & Roles

- **Dashboard**: Lihat informasi akun dan navigasi
- **Users**: Kelola users (jika punya permission users.read)
- **Roles**: Kelola roles (jika punya permission roles.read)
- **Profile**: Lihat profile sendiri

## Frontend Features

### Route Guards
Router secara otomatis:
- Redirect ke `/login` jika belum authenticated
- Redirect ke `/dashboard` jika sudah login dan akses guest page
- Block akses route jika tidak punya permission yang diperlukan
- Load user profile saat pertama kali akses protected route

### State Management (Pinia)
- **auth store**: User authentication, permissions, role checking
- **user store**: User data management
- **role store**: Role data management

### Permission Helpers
```javascript
// Di component
authStore.hasPermission('users.read')  // Check single permission
authStore.hasRole('admin')             // Check specific role
authStore.hasAnyRole('admin', 'manager') // Check multiple roles
```

## Development

### Backend Development
```bash
cd backend
npm run dev  # Menggunakan nodemon untuk auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite hot-reload
```

### Build untuk Production

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## Security Features

- **Password Hashing**: Menggunakan bcryptjs
- **JWT Authentication**: Token-based auth dengan expiry
- **SQL Injection Prevention**: Menggunakan parameterized queries
- **CORS**: Configured untuk development
- **Input Validation**: Menggunakan express-validator
- **Permission Checking**: Middleware untuk setiap protected route

## Customization

### Menambah Permission Baru

1. Tambahkan permission ke role di database
2. Tambahkan middleware check di route backend
3. Tambahkan conditional rendering di frontend

### Menambah Role Baru

Bisa dilakukan melalui UI (Role Management) atau via database.

## Troubleshooting

### Database Connection Error
- Pastikan PostgreSQL running: `docker-compose ps`
- Check .env credentials
- Restart Docker: `docker-compose restart`

### Frontend tidak bisa connect ke Backend
- Pastikan backend running di port 3000
- Check Vite proxy config di `vite.config.js`
- Check CORS settings di backend

### Permission Denied
- Check user role di database
- Verify permissions array di role
- Clear localStorage dan login ulang

## Tech Stack

**Backend:**
- Node.js + Express
- PostgreSQL
- JWT (jsonwebtoken)
- bcryptjs
- express-validator

**Frontend:**
- Vue 3 (Composition API)
- Vite
- Vue Router
- Pinia (State Management)
- Axios

**Database:**
- PostgreSQL 15

**DevOps:**
- Docker & Docker Compose

## License

MIT

## Author

Rochiyat - User Role Management System
