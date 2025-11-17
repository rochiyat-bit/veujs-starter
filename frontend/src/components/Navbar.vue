<template>
  <nav class="navbar">
    <div class="container navbar-content">
      <div class="navbar-brand">
        <router-link to="/dashboard">User Role Management</router-link>
      </div>

      <div class="navbar-menu">
        <router-link to="/dashboard" class="nav-link">Dashboard</router-link>

        <router-link
          v-if="authStore.hasPermission('users.read')"
          to="/users"
          class="nav-link"
        >
          Users
        </router-link>

        <router-link
          v-if="authStore.hasPermission('roles.read')"
          to="/roles"
          class="nav-link"
        >
          Roles
        </router-link>

        <router-link to="/profile" class="nav-link">Profile</router-link>

        <button @click="handleLogout" class="btn btn-sm btn-danger">Logout</button>
      </div>

      <div class="navbar-user">
        <span class="user-info">
          {{ authStore.user?.full_name || authStore.user?.username }}
          <span class="badge badge-primary">{{ authStore.userRole }}</span>
        </span>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 15px 0;
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.navbar-brand a {
  font-size: 20px;
  font-weight: bold;
  color: #4CAF50;
  text-decoration: none;
}

.navbar-menu {
  display: flex;
  gap: 20px;
  align-items: center;
  flex: 1;
  justify-content: center;
}

.nav-link {
  color: #333;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.nav-link:hover {
  background-color: #f5f5f5;
}

.nav-link.router-link-active {
  background-color: #4CAF50;
  color: white;
}

.navbar-user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}
</style>
