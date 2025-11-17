import { defineStore } from 'pinia'
import api from '@/config/api'

export const useUserStore = defineStore('user', {
  state: () => ({
    users: [],
    loading: false,
    error: null
  }),

  actions: {
    async fetchUsers() {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/users')
        this.users = response.data.users
        return response.data.users
      } catch (error) {
        this.error = error.response?.data?.error || 'Failed to fetch users'
        throw error
      } finally {
        this.loading = false
      }
    },

    async getUserById(id) {
      try {
        const response = await api.get(`/users/${id}`)
        return response.data.user
      } catch (error) {
        throw error
      }
    },

    async createUser(userData) {
      try {
        const response = await api.post('/users', userData)
        await this.fetchUsers() // Refresh list
        return response.data
      } catch (error) {
        throw error
      }
    },

    async updateUser(id, userData) {
      try {
        const response = await api.put(`/users/${id}`, userData)
        await this.fetchUsers() // Refresh list
        return response.data
      } catch (error) {
        throw error
      }
    },

    async deleteUser(id) {
      try {
        const response = await api.delete(`/users/${id}`)
        await this.fetchUsers() // Refresh list
        return response.data
      } catch (error) {
        throw error
      }
    }
  }
})
