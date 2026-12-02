import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Automatically attach the login token to protected requests
api.interceptors.request.use((config) => {
  const authData = sessionStorage.getItem('staffsync_auth')

  if (authData) {
    const { token } = JSON.parse(authData)

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  return config
})

export default api