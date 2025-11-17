<template>
  <div>
    <Navbar />
    <div class="container" style="margin-top: 30px;">
      <div class="page-header">
        <h1>Manajemen Roles</h1>
        <button
          v-if="authStore.hasPermission('all')"
          @click="showCreateModal = true"
          class="btn btn-primary"
        >
          + Tambah Role
        </button>
      </div>

      <div v-if="error" class="alert alert-error">{{ error }}</div>

      <div v-if="roleStore.loading" class="loading">Memuat data...</div>

      <div v-else class="card">
        <table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Role</th>
              <th>Deskripsi</th>
              <th>Permissions</th>
              <th v-if="authStore.hasPermission('all')">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="role in roleStore.roles" :key="role.id">
              <td>{{ role.id }}</td>
              <td>
                <span class="badge badge-primary">{{ role.name }}</span>
              </td>
              <td>{{ role.description || '-' }}</td>
              <td>
                <div class="permissions-badges">
                  <span
                    v-for="permission in role.permissions"
                    :key="permission"
                    class="badge badge-success"
                    style="margin-right: 5px; margin-bottom: 5px;"
                  >
                    {{ permission }}
                  </span>
                </div>
              </td>
              <td v-if="authStore.hasPermission('all')">
                <button
                  @click="editRole(role)"
                  class="btn btn-sm btn-secondary"
                  style="margin-right: 5px;"
                >
                  Edit
                </button>
                <button
                  @click="confirmDelete(role)"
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
          <h2>{{ showEditModal ? 'Edit Role' : 'Tambah Role Baru' }}</h2>
        </div>

        <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>

        <form @submit.prevent="showEditModal ? handleUpdate() : handleCreate()">
          <div class="form-group">
            <label>Nama Role</label>
            <input
              v-model="formData.name"
              type="text"
              class="form-control"
              required
            />
          </div>

          <div class="form-group">
            <label>Deskripsi</label>
            <textarea
              v-model="formData.description"
              class="form-control"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label>Permissions</label>
            <div class="alert alert-info">
              Masukkan permissions dipisahkan dengan koma. Contoh: users.read, users.create, users.update
            </div>
            <textarea
              v-model="permissionsText"
              class="form-control"
              rows="4"
              placeholder="users.read, users.create, users.update"
            ></textarea>
          </div>

          <div class="form-group">
            <label>Quick Permissions:</label>
            <div style="margin-top: 10px;">
              <button
                type="button"
                @click="setAdminPermissions"
                class="btn btn-sm btn-secondary"
                style="margin-right: 10px;"
              >
                Admin (Full Access)
              </button>
              <button
                type="button"
                @click="setManagerPermissions"
                class="btn btn-sm btn-secondary"
                style="margin-right: 10px;"
              >
                Manager
              </button>
              <button
                type="button"
                @click="setUserPermissions"
                class="btn btn-sm btn-secondary"
              >
                User
              </button>
            </div>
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
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRoleStore } from '@/stores/role'
import Navbar from '@/components/Navbar.vue'

const authStore = useAuthStore()
const roleStore = useRoleStore()

const showCreateModal = ref(false)
const showEditModal = ref(false)
const loading = ref(false)
const error = ref(null)
const modalError = ref(null)

const formData = ref({
  name: '',
  description: '',
  permissions: []
})

const permissionsText = ref('')

const currentEditId = ref(null)

onMounted(async () => {
  try {
    await roleStore.fetchRoles()
  } catch (err) {
    error.value = 'Gagal memuat data'
  }
})

const editRole = (role) => {
  currentEditId.value = role.id
  formData.value = {
    name: role.name,
    description: role.description,
    permissions: role.permissions
  }
  permissionsText.value = role.permissions.join(', ')
  showEditModal.value = true
}

const handleCreate = async () => {
  loading.value = true
  modalError.value = null

  try {
    const permissions = permissionsText.value
      .split(',')
      .map(p => p.trim())
      .filter(p => p)

    await roleStore.createRole({
      ...formData.value,
      permissions
    })
    closeModal()
  } catch (err) {
    modalError.value = err.response?.data?.error || 'Gagal membuat role'
  } finally {
    loading.value = false
  }
}

const handleUpdate = async () => {
  loading.value = true
  modalError.value = null

  try {
    const permissions = permissionsText.value
      .split(',')
      .map(p => p.trim())
      .filter(p => p)

    await roleStore.updateRole(currentEditId.value, {
      ...formData.value,
      permissions
    })
    closeModal()
  } catch (err) {
    modalError.value = err.response?.data?.error || 'Gagal mengupdate role'
  } finally {
    loading.value = false
  }
}

const confirmDelete = async (role) => {
  if (confirm(`Apakah Anda yakin ingin menghapus role ${role.name}?`)) {
    try {
      await roleStore.deleteRole(role.id)
    } catch (err) {
      error.value = err.response?.data?.error || 'Gagal menghapus role'
    }
  }
}

const setAdminPermissions = () => {
  permissionsText.value = 'all'
}

const setManagerPermissions = () => {
  permissionsText.value = 'users.read, users.create, users.update, roles.read'
}

const setUserPermissions = () => {
  permissionsText.value = 'profile.read, profile.update'
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  modalError.value = null
  currentEditId.value = null
  formData.value = {
    name: '',
    description: '',
    permissions: []
  }
  permissionsText.value = ''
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

.permissions-badges {
  display: flex;
  flex-wrap: wrap;
}
</style>
