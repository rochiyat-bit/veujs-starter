<template>
  <div>
    <Navbar />
    <div class="container" style="margin-top: 30px;">
      <h1>Profile Saya</h1>

      <div class="card">
        <h2>Informasi Akun</h2>

        <div class="profile-info">
          <div class="info-row">
            <label>Username:</label>
            <span>{{ authStore.user?.username }}</span>
          </div>

          <div class="info-row">
            <label>Email:</label>
            <span>{{ authStore.user?.email }}</span>
          </div>

          <div class="info-row">
            <label>Nama Lengkap:</label>
            <span>{{ authStore.user?.full_name || '-' }}</span>
          </div>

          <div class="info-row">
            <label>Role:</label>
            <span class="badge badge-primary">{{ authStore.userRole }}</span>
          </div>

          <div class="info-row">
            <label>Terdaftar:</label>
            <span>{{ formatDate(authStore.user?.created_at) }}</span>
          </div>
        </div>

        <div style="margin-top: 30px;">
          <h3>Hak Akses & Permissions</h3>
          <div v-if="authStore.hasPermission('all')" class="alert alert-success">
            Anda memiliki akses penuh sebagai Administrator
          </div>
          <div v-else style="margin-top: 15px;">
            <div class="permissions-list">
              <span
                v-for="permission in authStore.userPermissions"
                :key="permission"
                class="badge badge-primary"
                style="margin-right: 10px; margin-bottom: 10px;"
              >
                {{ permission }}
              </span>
            </div>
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

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script>

<style scoped>
h1 {
  color: #333;
  margin-bottom: 20px;
}

.profile-info {
  margin-top: 20px;
}

.info-row {
  display: flex;
  padding: 15px 0;
  border-bottom: 1px solid #eee;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row label {
  flex: 0 0 200px;
  font-weight: 600;
  color: #555;
}

.info-row span {
  flex: 1;
  color: #333;
}

.permissions-list {
  display: flex;
  flex-wrap: wrap;
}
</style>
