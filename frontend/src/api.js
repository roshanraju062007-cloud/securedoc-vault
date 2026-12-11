import axios from 'axios'

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
})

api.interceptors.request.use((config) => {
    const isAuthPage = config.url.includes('/auth/login/') || config.url.includes('/auth/register/')
    const token = localStorage.getItem('access')
    if (token && !isAuthPage) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export default api