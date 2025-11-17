import { defineStore } from 'pinia'
import api from '@/config/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    userRole: (state) => state.user?.role?.name || null,
    userPermissions: (state) => state.user?.role?.permissions || [],

    hasPermission: (state) => (permission) => {
      const permissions = state.user?.role?.permissions || []
      return permissions.includes('all') || permissions.includes(permission)
    },

    hasRole: (state) => (role) => {
      return state.user?.role?.name === role
    },

    hasAnyRole: (state) => (...roles) => {
      return roles.includes(state.user?.role?.name)
    }
  },

  actions: {
    async login(email, password) {
      this.loading = true
      this.error = null

      try {
        const response = await api.post('/auth/login', { email, password })

        this.token = response.data.token
        this.user = response.data.user

        localStorage.setItem('token', this.token)

        return response.data
      } catch (error) {
        this.error = error.response?.data?.error || 'Login failed'
        throw error
      } finally {
        this.loading = false
      }
    },

    async register(userData) {
      this.loading = true
      this.error = null

      try {
        const response = await api.post('/auth/register', userData)
        return response.data
      } catch (error) {
        this.error = error.response?.data?.error || 'Registration failed'
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchProfile() {
      try {
        const response = await api.get('/auth/profile')
        this.user = response.data.user
        return response.data.user
      } catch (error) {
        this.logout()
        throw error
      }
    },

    logout() {
      this.user = null
      this.token = null
      localStorage.removeItem('token')
    }
  }
})
