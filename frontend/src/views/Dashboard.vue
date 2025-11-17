<template>
  <div>
    <Navbar />
    <div class="container" style="margin-top: 30px;">
      <h1>Dashboard</h1>

      <div class="card">
        <h2>Selamat Datang, {{ authStore.user?.full_name || authStore.user?.username }}!</h2>
        <p>Role Anda: <span class="badge badge-primary">{{ authStore.userRole }}</span></p>

        <div class="stats-grid" style="margin-top: 30px;">
          <div class="stat-card card">
            <h3>Informasi Akun</h3>
            <div style="margin-top: 15px;">
              <p><strong>Username:</strong> {{ authStore.user?.username }}</p>
              <p><strong>Email:</strong> {{ authStore.user?.email }}</p>
              <p><strong>Role:</strong> {{ authStore.userRole }}</p>
            </div>
          </div>

          <div class="stat-card card">
            <h3>Hak Akses</h3>
            <div style="margin-top: 15px;">
              <div v-if="authStore.hasPermission('all')" class="alert alert-success">
                Anda memiliki akses penuh (Administrator)
              </div>
              <div v-else>
                <p><strong>Permissions:</strong></p>
                <ul style="margin-left: 20px; margin-top: 10px;">
                  <li v-for="permission in authStore.userPermissions" :key="permission">
                    {{ permission }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div style="margin-top: 30px;">
          <h3>Menu Navigasi</h3>
          <div class="menu-grid">
            <router-link
              v-if="authStore.hasPermission('users.read')"
              to="/users"
              class="menu-item card"
            >
              <h4>Kelola Users</h4>
              <p>Lihat dan kelola data pengguna</p>
            </router-link>

            <router-link
              v-if="authStore.hasPermission('roles.read')"
              to="/roles"
              class="menu-item card"
            >
              <h4>Kelola Roles</h4>
              <p>Lihat dan kelola role & permissions</p>
            </router-link>

            <router-link to="/profile" class="menu-item card">
              <h4>Profile Saya</h4>
              <p>Lihat dan update profile Anda</p>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import Navbar from '@/components/Navbar.vue'

const authStore = useAuthStore()
</script>

<style scoped>
h1 {
  color: #333;
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.stat-card h3 {
  color: #4CAF50;
  margin-bottom: 10px;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 15px;
}

.menu-item {
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  transition: all 0.3s ease;
}

.menu-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.menu-item h4 {
  color: #4CAF50;
  margin-bottom: 10px;
}

.menu-item p {
  color: #666;
  font-size: 14px;
}
</style>
