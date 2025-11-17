<template>
  <div>
    <Navbar />
    <div class="container" style="margin-top: 30px;">
      <div class="page-header">
        <h1>Manajemen Users</h1>
        <button
          v-if="authStore.hasPermission('users.create')"
          @click="showCreateModal = true"
          class="btn btn-primary"
        >
          + Tambah User
        </button>
      </div>

      <div v-if="error" class="alert alert-error">{{ error }}</div>

      <div v-if="userStore.loading" class="loading">Memuat data...</div>

      <div v-else class="card">
        <table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Nama Lengkap</th>
              <th>Role</th>
              <th>Status</th>
              <th v-if="authStore.hasPermission('users.update')">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in userStore.users" :key="user.id">
              <td>{{ user.id }}</td>
              <td>{{ user.username }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.full_name || '-' }}</td>
              <td>
                <span class="badge badge-primary">{{ user.role?.name }}</span>
              </td>
              <td>
                <span :class="['badge', user.is_active ? 'badge-success' : 'badge-danger']">
                  {{ user.is_active ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td v-if="authStore.hasPermission('users.update')">
                <button
                  @click="editUser(user)"
                  class="btn btn-sm btn-secondary"
                  style="margin-right: 5px;"
                >
                  Edit
                </button>
                <button
                  v-if="authStore.hasPermission('all')"
                  @click="confirmDelete(user)"
                  class="btn btn-sm btn-danger"
                >
                  Hapus
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="showCreateModal || showEditModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ showEditModal ? 'Edit User' : 'Tambah User Baru' }}</h2>
        </div>

        <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>

        <form @submit.prevent="showEditModal ? handleUpdate() : handleCreate()">
          <div class="form-group">
            <label>Username</label>
            <input
              v-model="formData.username"
              type="text"
              class="form-control"
              required
            />
          </div>

          <div class="form-group">
            <label>Email</label>
            <input
              v-model="formData.email"
              type="email"
              class="form-control"
              required
            />
          </div>

          <div class="form-group">
            <label>Nama Lengkap</label>
            <input
              v-model="formData.full_name"
              type="text"
              class="form-control"
            />
          </div>

          <div v-if="!showEditModal" class="form-group">
            <label>Password</label>
            <input
              v-model="formData.password"
              type="password"
              class="form-control"
              :required="!showEditModal"
            />
          </div>

          <div class="form-group">
            <label>Role</label>
            <select v-model="formData.role_id" class="form-control" required>
              <option value="">Pilih Role</option>
              <option v-for="role in roleStore.roles" :key="role.id" :value="role.id">
                {{ role.name }}
              </option>
            </select>
          </div>

          <div v-if="showEditModal" class="form-group">
            <label>
              <input type="checkbox" v-model="formData.is_active" />
              Aktif
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" @click="closeModal" class="btn btn-secondary">
              Batal
            </button>
            <button type="submit" class="btn btn-primary" :disabled="loading">
              {{ loading ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { useRoleStore } from '@/stores/role'
import Navbar from '@/components/Navbar.vue'

const authStore = useAuthStore()
const userStore = useUserStore()
const roleStore = useRoleStore()

const showCreateModal = ref(false)
const showEditModal = ref(false)
const loading = ref(false)
const error = ref(null)
const modalError = ref(null)

const formData = ref({
  username: '',
  email: '',
  full_name: '',
  password: '',
  role_id: '',
  is_active: true
})

const currentEditId = ref(null)

onMounted(async () => {
  try {
    await Promise.all([
      userStore.fetchUsers(),
      roleStore.fetchRoles()
    ])
  } catch (err) {
    error.value = 'Gagal memuat data'
  }
})

const editUser = (user) => {
  currentEditId.value = user.id
  formData.value = {
    username: user.username,
    email: user.email,
    full_name: user.full_name,
    role_id: user.role.id,
    is_active: user.is_active
  }
  showEditModal.value = true
}

const handleCreate = async () => {
  loading.value = true
  modalError.value = null

  try {
    await userStore.createUser(formData.value)
    closeModal()
  } catch (err) {
    modalError.value = err.response?.data?.error || 'Gagal membuat user'
  } finally {
    loading.value = false
  }
}

const handleUpdate = async () => {
  loading.value = true
  modalError.value = null

  try {
    await userStore.updateUser(currentEditId.value, formData.value)
    closeModal()
  } catch (err) {
    modalError.value = err.response?.data?.error || 'Gagal mengupdate user'
  } finally {
    loading.value = false
  }
}

const confirmDelete = async (user) => {
  if (confirm(`Apakah Anda yakin ingin menghapus user ${user.username}?`)) {
    try {
      await userStore.deleteUser(user.id)
    } catch (err) {
      error.value = err.response?.data?.error || 'Gagal menghapus user'
    }
  }
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  modalError.value = null
  currentEditId.value = null
  formData.value = {
    username: '',
    email: '',
    full_name: '',
    password: '',
    role_id: '',
    is_active: true
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

h1 {
  color: #333;
  margin: 0;
}
</style>
