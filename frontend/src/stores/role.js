import { defineStore } from 'pinia'
import api from '@/config/api'

export const useRoleStore = defineStore('role', {
  state: () => ({
    roles: [],
    loading: false,
    error: null
  }),

  actions: {
    async fetchRoles() {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/roles')
        this.roles = response.data.roles
        return response.data.roles
      } catch (error) {
        this.error = error.response?.data?.error || 'Failed to fetch roles'
        throw error
      } finally {
        this.loading = false
      }
    },

    async getRoleById(id) {
      try {
        const response = await api.get(`/roles/${id}`)
        return response.data.role
      } catch (error) {
        throw error
      }
    },

    async createRole(roleData) {
      try {
        const response = await api.post('/roles', roleData)
        await this.fetchRoles() // Refresh list
        return response.data
      } catch (error) {
        throw error
      }
    },

    async updateRole(id, roleData) {
      try {
        const response = await api.put(`/roles/${id}`, roleData)
        await this.fetchRoles() // Refresh list
        return response.data
      } catch (error) {
        throw error
      }
    },

    async deleteRole(id) {
      try {
        const response = await api.delete(`/roles/${id}`)
        await this.fetchRoles() // Refresh list
        return response.data
      } catch (error) {
        throw error
      }
    }
  }
})
